import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DataSource } from 'typeorm';

type RequestHeaders = Record<string, string | undefined>;
type FunctionSelection = {
  functionId?: unknown;
  startDate?: unknown;
  endDate?: unknown;
};

// prettier-ignore
@Injectable()
export class OrganizationFunctionAssignmentService {
  constructor(
    private readonly db: DataSource,
    private readonly config: ConfigService,
  ) {}

  private actor(headers: RequestHeaders): string {
    const header = this.config.getOrThrow<string>('userHeader');
    const value = headers[header] ?? headers[header.toLowerCase()];
    if (!value?.trim()) {
      throw new BadRequestException('Authenticated user identity is missing');
    }
    return value.trim();
  }

  private text(value: unknown, field: string, max = 255): string {
    if (typeof value !== 'string' || !value.trim() || value.trim().length > max) {
      throw new BadRequestException(`${field} is required and must be at most ${max} characters`);
    }
    return value.trim();
  }

  private date(value: unknown, field: string): string {
    if (
      typeof value !== 'string' ||
      !/^\\d{4}-\\d{2}-\\d{2}$/.test(value) ||
      Number.isNaN(Date.parse(`${value}T00:00:00Z`)) ||
      new Date(`${value}T00:00:00Z`).toISOString().slice(0, 10) !== value
    ) {
      throw new BadRequestException(`${field} must be a valid YYYY-MM-DD date`);
    }
    return value;
  }

  private async activeUser(username: string): Promise<string> {
    const rows: Array<{ id: string }> = await this.db.query(
      'SELECT id FROM app_users WHERE lower(username) = lower($1) AND active = TRUE LIMIT 1',
      [username],
    );
    if (!rows[0]) throw new NotFoundException('Active KHI-FLOWS user not found');
    return rows[0].id;
  }

  async listProfiles() {
    return this.db.query(
      `SELECT profile.id, profile.code, profile.title, profile.description, profile.active,
              COALESCE(
                json_agg(json_build_object(
                  'id', jobFunction.id,
                  'code', jobFunction.code,
                  'name', jobFunction.name,
                  'description', jobFunction.description,
                  'sortOrder', profileFunction."sortOrder"
                ) ORDER BY profileFunction."sortOrder", jobFunction.name)
                FILTER (WHERE jobFunction.id IS NOT NULL),
                '[]'::json
              ) AS functions
         FROM organization_positions profile
         LEFT JOIN organization_position_functions profileFunction
           ON profileFunction."positionId" = profile.id
         LEFT JOIN job_functions jobFunction
           ON jobFunction.id = profileFunction."functionId"
        GROUP BY profile.id
        ORDER BY profile.title, profile.code`,
    );
  }

  async createProfile(
    input: { code?: unknown; title?: unknown; description?: unknown },
    headers: RequestHeaders,
  ) {
    const code = this.text(input.code, 'code', 64).toUpperCase();
    const title = this.text(input.title, 'title');
    if (input.description !== undefined && input.description !== null && typeof input.description !== 'string') {
      throw new BadRequestException('description must be text or null');
    }
    try {
      const rows = await this.db.query(
        `INSERT INTO organization_positions ("createdBy", code, title, description, active)
         VALUES ($1, $2, $3, $4, TRUE)
         RETURNING id, code, title, description, active`,
        [this.actor(headers), code, title, typeof input.description === 'string' ? input.description.trim() || null : null],
      );
      return rows[0];
    } catch (error) {
      if ((error as { code?: string }).code === '23505') {
        throw new ConflictException('A job profile with this code already exists');
      }
      throw error;
    }
  }

  async updateProfile(
    profileId: string,
    input: { code?: unknown; title?: unknown; description?: unknown; active?: unknown },
  ) {
    const rows = await this.db.query(
      'SELECT id, code, title, description, active FROM organization_positions WHERE id = $1 FOR UPDATE',
      [profileId],
    );
    const profile = rows[0];
    if (!profile) throw new NotFoundException('Job profile not found');

    const code = input.code === undefined ? profile.code : this.text(input.code, 'code', 64).toUpperCase();
    const title = input.title === undefined ? profile.title : this.text(input.title, 'title');
    if (input.description !== undefined && input.description !== null && typeof input.description !== 'string') {
      throw new BadRequestException('description must be text or null');
    }
    const description = input.description === undefined
      ? profile.description
      : typeof input.description === 'string' ? input.description.trim() || null : null;
    if (input.active !== undefined && typeof input.active !== 'boolean') {
      throw new BadRequestException('active must be boolean');
    }
    const active = input.active === undefined ? profile.active : input.active;
    if (!active && profile.active) {
      const pending = await this.db.query(
        `SELECT 1 FROM organization_function_assignment_functions item
          JOIN organization_function_assignments assignment ON assignment.id = item."assignmentId"
          JOIN organization_position_functions profileFunction ON profileFunction."functionId" = item."functionId"
         WHERE profileFunction."positionId" = $1
           AND (assignment."endDate" IS NULL OR assignment."endDate" >= CURRENT_DATE)
         LIMIT 1`,
        [profileId],
      );
      if (pending.length) throw new ConflictException('End current assignments before deactivating this job profile');
    }
    try {
      const updated = await this.db.query(
        `UPDATE organization_positions
            SET code = $2, title = $3, description = $4, active = $5, "updatedAt" = now()
          WHERE id = $1
          RETURNING id, code, title, description, active`,
        [profileId, code, title, description, active],
      );
      return updated[0];
    } catch (error) {
      if ((error as { code?: string }).code === '23505') {
        throw new ConflictException('A job profile with this code already exists');
      }
      throw error;
    }
  }

  async addProfileFunction(
    profileId: string,
    input: { functionId?: unknown; sortOrder?: unknown },
    headers: RequestHeaders,
  ) {
    const functionId = this.text(input.functionId, 'functionId', 36);
    const sortOrder = input.sortOrder === undefined ? 0 : input.sortOrder;
    if (!Number.isInteger(sortOrder) || Number(sortOrder) < 0 || Number(sortOrder) > 10000) {
      throw new BadRequestException('sortOrder must be an integer between 0 and 10000');
    }
    const [profileRows, functionRows] = await Promise.all([
      this.db.query('SELECT id FROM organization_positions WHERE id = $1 AND active = TRUE', [profileId]),
      this.db.query('SELECT id FROM job_functions WHERE id = $1 AND active = TRUE', [functionId]),
    ]);
    if (!profileRows.length) throw new NotFoundException('Active job profile not found');
    if (!functionRows.length) throw new NotFoundException('Active job function not found');
    const existing = await this.db.query(
      'SELECT "positionId" FROM organization_position_functions WHERE "functionId" = $1',
      [functionId],
    );
    if (existing.length) {
      throw new ConflictException(existing[0].positionId === profileId
        ? 'This function is already part of the job profile'
        : 'A job function can belong to only one job profile');
    }
    const rows = await this.db.query(
      `INSERT INTO organization_position_functions ("createdBy", "positionId", "functionId", "sortOrder")
       VALUES ($1, $2, $3, $4) RETURNING id, "positionId", "functionId", "sortOrder"`,
      [this.actor(headers), profileId, functionId, sortOrder],
    );
    return rows[0];
  }

  async removeProfileFunction(profileId: string, functionId: string) {
    const used = await this.db.query(
      'SELECT 1 FROM organization_function_assignment_functions WHERE "functionId" = $1 LIMIT 1',
      [functionId],
    );
    if (used.length) {
      throw new ConflictException('This function is used by assignment history and cannot be detached from its job profile');
    }
    const result = await this.db.query(
      'DELETE FROM organization_position_functions WHERE "positionId" = $1 AND "functionId" = $2 RETURNING id',
      [profileId, functionId],
    );
    if (!result.length) throw new NotFoundException('Job profile function link not found');
    return { removed: true };
  }

  async listAssignments(projectId?: string) {
    const values: unknown[] = [];
    const filter = projectId ? (values.push(projectId), 'WHERE assignment."projectId" = $1') : '';
    return this.db.query(
      `SELECT assignment.id, assignment."userId", appUser.username, assignment."projectId",
              project.name AS "projectName", assignment."startDate", assignment."endDate",
              assignment."isActing", assignment.note,
              COALESCE(
                json_agg(json_build_object(
                  'id', jobFunction.id,
                  'code', jobFunction.code,
                  'name', jobFunction.name,
                  'profileId', profile.id,
                  'profileTitle', profile.title,
                  'startDate', item."startDate",
                  'endDate', item."endDate"
                ) ORDER BY profile.title, jobFunction.name)
                FILTER (WHERE jobFunction.id IS NOT NULL),
                '[]'::json
              ) AS functions
         FROM organization_function_assignments assignment
         JOIN app_users appUser ON appUser.id = assignment."userId"
         LEFT JOIN projects project ON project.id = assignment."projectId"
         LEFT JOIN organization_function_assignment_functions item ON item."assignmentId" = assignment.id
         LEFT JOIN job_functions jobFunction ON jobFunction.id = item."functionId"
         LEFT JOIN organization_position_functions profileFunction ON profileFunction."functionId" = jobFunction.id
         LEFT JOIN organization_positions profile ON profile.id = profileFunction."positionId"
         ${filter}
        GROUP BY assignment.id, appUser.username, project.name
        ORDER BY assignment."startDate" DESC, appUser.username`,
      values,
    );
  }

  async createAssignment(
    input: {
      userId?: unknown;
      projectId?: unknown;
      startDate?: unknown;
      endDate?: unknown;
      isActing?: unknown;
      note?: unknown;
      functionIds?: unknown;
      functions?: unknown;
    },
    headers: RequestHeaders,
  ) {
    const username = this.text(input.userId, 'userId');
    const userId = await this.activeUser(username);
    const projectId = input.projectId === undefined || input.projectId === null || input.projectId === ''
      ? null
      : this.text(input.projectId, 'projectId', 36);
    const startDate = this.date(input.startDate, 'startDate');
    const endDate = input.endDate === undefined || input.endDate === null || input.endDate === ''
      ? null
      : this.date(input.endDate, 'endDate');
    if (endDate && endDate < startDate) throw new BadRequestException('endDate cannot be earlier than startDate');
    if (input.isActing !== undefined && typeof input.isActing !== 'boolean') {
      throw new BadRequestException('isActing must be boolean');
    }
    if (input.note !== undefined && input.note !== null && typeof input.note !== 'string') {
      throw new BadRequestException('note must be text or null');
    }

    const rawFunctions: FunctionSelection[] | null = Array.isArray(input.functions)
      ? (input.functions as FunctionSelection[])
      : Array.isArray(input.functionIds)
        ? (input.functionIds as unknown[]).map(
            (functionId): FunctionSelection => ({ functionId }),
          )
        : null;
    if (!rawFunctions || rawFunctions.length === 0) {
      throw new BadRequestException('Select at least one function for the assignment');
    }
    const seen = new Set<string>();
    const selections = rawFunctions.map((selection, index) => {
      const selectedFunctionId = this.text(selection.functionId, `functions[${index}].functionId`, 36);
      if (seen.has(selectedFunctionId)) throw new BadRequestException(`Function ${selectedFunctionId} is duplicated`);
      seen.add(selectedFunctionId);
      const functionStart = selection.startDate === undefined || selection.startDate === null || selection.startDate === ''
        ? null : this.date(selection.startDate, `functions[${index}].startDate`);
      const functionEnd = selection.endDate === undefined || selection.endDate === null || selection.endDate === ''
        ? null : this.date(selection.endDate, `functions[${index}].endDate`);
      if (functionStart && functionStart < startDate) throw new BadRequestException('A function period cannot start before its assignment');
      if (endDate && functionStart && functionStart > endDate) throw new BadRequestException('A function period cannot start after its assignment ends');
      if (functionEnd && functionEnd < (functionStart ?? startDate)) throw new BadRequestException('A function end date cannot be earlier than its start date');
      if (endDate && functionEnd && functionEnd > endDate) throw new BadRequestException('A function period cannot end after its assignment');
      return { functionId: selectedFunctionId, startDate: functionStart, endDate: functionEnd };
    });

    const ids = selections.map(selection => selection.functionId);
    const activeFunctions = await this.db.query(
      'SELECT id FROM job_functions WHERE active = TRUE AND id = ANY($1::uuid[])',
      [ids],
    );
    if (activeFunctions.length !== ids.length) throw new NotFoundException('One or more active job functions were not found');
    const profileLinks = await this.db.query(
      'SELECT "functionId" FROM organization_position_functions WHERE "functionId" = ANY($1::uuid[])',
      [ids],
    );
    if (profileLinks.length !== ids.length) {
      throw new BadRequestException('Every assigned function must belong to a job profile');
    }
    if (projectId) {
      const membership = await this.db.query(
        'SELECT 1 FROM project_members WHERE "projectId" = $1 AND lower("userId") = lower($2) LIMIT 1',
        [projectId, username],
      );
      if (!membership.length) throw new BadRequestException('The selected user is not a member of this project');
    }

    return this.db.transaction(async manager => {
      const created = await manager.query(
        `INSERT INTO organization_function_assignments
          ("createdBy", "userId", "projectId", "startDate", "endDate", "isActing", note)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         RETURNING id, "userId", "projectId", "startDate", "endDate", "isActing", note`,
        [this.actor(headers), userId, projectId, startDate, endDate, input.isActing === true, typeof input.note === 'string' ? input.note.trim() || null : null],
      );
      const assignment = created[0];
      for (const selection of selections) {
        await manager.query(
          `INSERT INTO organization_function_assignment_functions
            ("createdBy", "assignmentId", "functionId", "startDate", "endDate")
           VALUES ($1, $2, $3, $4, $5)`,
          [this.actor(headers), assignment.id, selection.functionId, selection.startDate, selection.endDate],
        );
      }
      return assignment;
    });
  }

  async updateAssignment(assignmentId: string, input: { endDate?: unknown }) {
    if (input.endDate === undefined) throw new BadRequestException('endDate is required');
    const rows = await this.db.query(
      'SELECT id, "startDate" FROM organization_function_assignments WHERE id = $1',
      [assignmentId],
    );
    if (!rows[0]) throw new NotFoundException('Function assignment not found');
    const endDate = input.endDate === null || input.endDate === ''
      ? null : this.date(input.endDate, 'endDate');
    if (endDate && endDate < rows[0].startDate) throw new BadRequestException('endDate cannot be earlier than startDate');
    if (endDate) {
      const outOfRangeFunctions = await this.db.query(
        `SELECT 1
           FROM organization_function_assignment_functions
          WHERE "assignmentId" = $1
            AND (
              ("startDate" IS NOT NULL AND "startDate" > $2)
              OR ("endDate" IS NOT NULL AND "endDate" > $2)
            )
          LIMIT 1`,
        [assignmentId, endDate],
      );
      if (outOfRangeFunctions.length) {
        throw new ConflictException('The assignment end date cannot precede a function-specific period');
      }
    }
    const updated = await this.db.query(
      `UPDATE organization_function_assignments SET "endDate" = $2, "updatedAt" = now()
        WHERE id = $1 RETURNING id, "userId", "projectId", "startDate", "endDate", "isActing", note`,
      [assignmentId, endDate],
    );
    return updated[0];
  }
}
