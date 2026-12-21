import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DataSource } from 'typeorm';
import { ProjectMemberRole } from '../ProjectContext/infrastructure/entities/projectMember.ormEntity';
import { ProjectResourceAccessService } from '../ProjectContext/projectResourceAccess.service';
import { ContentStatusEnum } from '../ResourceContext/shared/types/Content';
import { extractBpmnLaneIds } from '../JobArchitecture/infrastructure/bpmnActivityIds';

type RequestHeaders = Record<string, string | undefined>;
type MappingStatus = 'mapped' | 'to_map' | 'not_applicable';

type FunctionLaneMappingRow = {
  id: string;
  resourceId: string;
  functionId: string | null;
  functionCode: string | null;
  functionName: string | null;
  laneId: string | null;
  status: MappingStatus;
  note: string | null;
  createdAt: Date;
  updatedAt: Date;
};

type FunctionLaneMappingRow = {
  id: string;
  resourceId: string;
  functionId: string | null;
  functionCode: string | null;
  functionName: string | null;
  laneId: string | null;
  status: MappingStatus;
  note: string | null;
  createdAt: Date;
  updatedAt: Date;
};

@Injectable()
export class OrganizationFunctionLaneMappingService {
  constructor(
    private readonly db: DataSource,
    private readonly projectAccess: ProjectResourceAccessService,
  ) {}

  private text(value: unknown, field: string, max = 255): string {
    if (
      typeof value !== 'string' ||
      !value.trim() ||
      value.trim().length > max
    ) {
      throw new BadRequestException(
        `${field} is required and must be at most ${max} characters`,
      );
    }
    return value.trim();
  }

  private async assertProcessAccess(
    projectId: string,
    resourceId: string,
    headers: RequestHeaders,
    write: boolean,
  ): Promise<string> {
    const userId = await this.projectAccess.assertProjectRole(
      projectId,
      headers,
      write ? ProjectMemberRole.Modeler : ProjectMemberRole.Viewer,
      { allowOrganizationAdmin: true },
    );
    const links = await this.db.query(
      'SELECT 1 FROM project_processes WHERE "projectId" = $1 AND "resourceId" = $2 LIMIT 1',
      [projectId, resourceId],
    );
    if (!links.length) {
      throw new NotFoundException('BPMN process is not linked to this project');
    }
    return userId;
  }

  private async publishedLanes(resourceId: string): Promise<{
    version: number | null;
    laneIds: Set<string>;
  }> {
    const rows = await this.db.query(
      `SELECT version, content FROM contents
        WHERE "resourceId" = $1 AND status = $2
        ORDER BY version DESC NULLS LAST, "createdAt" DESC
        LIMIT 1`,
      [resourceId, ContentStatusEnum.Published],
    );
    if (!rows[0]) {
      throw new BadRequestException(
        'The BPMN process has no published content; publish it before mapping lanes',
      );
    }
    try {
      return {
        version: rows[0].version ?? null,
        laneIds: extractBpmnLaneIds(rows[0].content),
      };
    } catch (error) {
      throw new BadRequestException(
        error instanceof Error
          ? error.message
          : 'Published BPMN content could not be parsed',
      );
    }
  }

  async list(
    projectId: string,
    resourceIdInput: unknown,
    headers: RequestHeaders,
  ) {
    const resourceId = this.text(resourceIdInput, 'resourceId', 36);
    await this.assertProcessAccess(projectId, resourceId, headers, false);
    const [{ version, laneIds }, mappings] = await Promise.all([
      this.publishedLanes(resourceId),
      this.db.query<FunctionLaneMappingRow>(
        `SELECT mapping.id, mapping."resourceId", mapping."functionId",
                jobFunction.code AS "functionCode", jobFunction.name AS "functionName",
                mapping."laneId", mapping.status, mapping.note,
                mapping."createdAt", mapping."updatedAt"
           FROM organization_function_lane_mappings mapping
           LEFT JOIN job_functions jobFunction ON jobFunction.id = mapping."functionId"
          WHERE mapping."resourceId" = $1
          ORDER BY jobFunction.name NULLS LAST, mapping."laneId" NULLS LAST`,
        [resourceId],
      ),
    ]);
    const registeredLaneIds = new Set(
      mappings
        .filter(
          (item) =>
            item.laneId &&
            (item.status === 'mapped' || item.status === 'not_applicable'),
        )
        .map((item) => item.laneId),
    );
    const mappedFunctionIds = new Set(
      mappings
        .filter((item) => item.functionId && item.status === 'mapped')
        .map((item) => item.functionId),
    );
    const laneRows = [...laneIds].map((laneId) => ({
      laneId,
      status: registeredLaneIds.has(laneId) ? 'qualified' : 'without_function',
    }));
    const functionsWithoutLane = mappings
      .filter((item) => item.functionId && item.status === 'to_map')
      .map((item) => ({
        functionId: item.functionId,
        functionCode: item.functionCode,
        functionName: item.functionName,
        status: 'without_lane',
      }));
    const staleLaneMappings = mappings
      .filter((item) => item.laneId && !laneIds.has(item.laneId))
      .map((item) => ({
        mappingId: item.id,
        laneId: item.laneId,
        status: 'lane_missing_from_latest_published_version',
      }));
    return {
      projectId,
      resourceId,
      publishedVersion: version,
      mappings,
      diagnostics: {
        lanesWithoutFunction: laneRows.filter(
          (item) => item.status === 'without_function',
        ),
        functionsWithoutLane,
        staleLaneMappings,
        counts: {
          lanes: laneIds.size,
          mappedFunctions: mappedFunctionIds.size,
          lanesWithoutFunction: laneRows.filter(
            (item) => item.status === 'without_function',
          ).length,
          functionsWithoutLane: functionsWithoutLane.length,
          staleLaneMappings: staleLaneMappings.length,
        },
      },
    };
  }

  async create(
    projectId: string,
    input: {
      resourceId?: unknown;
      functionId?: unknown;
      laneId?: unknown;
      status?: unknown;
      note?: unknown;
    },
    headers: RequestHeaders,
  ) {
    const resourceId = this.text(input.resourceId, 'resourceId', 36);
    const userId = await this.assertProcessAccess(
      projectId,
      resourceId,
      headers,
      true,
    );
    const status = (input.status ?? 'mapped') as MappingStatus;
    if (!['mapped', 'to_map', 'not_applicable'].includes(status)) {
      throw new BadRequestException(
        'status must be mapped, to_map or not_applicable',
      );
    }
    const functionId =
      input.functionId == null
        ? null
        : this.text(input.functionId, 'functionId', 36);
    const laneId =
      input.laneId == null ? null : this.text(input.laneId, 'laneId');
    const hasFunction = Boolean(functionId);
    const hasLane = Boolean(laneId);
    if (
      (status === 'mapped' && (!hasFunction || !hasLane)) ||
      (status !== 'mapped' && hasFunction === hasLane)
    ) {
      throw new BadRequestException(
        'A mapped record requires both functionId and laneId; to_map/not_applicable requires exactly one',
      );
    }

    if (functionId) {
      const functions = await this.db.query(
        `SELECT jobFunction.id
           FROM job_functions jobFunction
           JOIN organization_position_functions profileFunction
             ON profileFunction."functionId" = jobFunction.id
          WHERE jobFunction.id = $1 AND jobFunction.active = TRUE
          LIMIT 1`,
        [functionId],
      );
      if (!functions.length) {
        throw new NotFoundException(
          'Active function linked to a job profile not found',
        );
      }
    }
    if (laneId) {
      const { laneIds } = await this.publishedLanes(resourceId);
      if (!laneIds.has(laneId)) {
        throw new BadRequestException(
          'The lane ID was not found in the latest published BPMN content',
        );
      }
    }
    try {
      const rows = await this.db.query(
        `INSERT INTO organization_function_lane_mappings
          ("createdBy", "resourceId", "functionId", "laneId", status, note)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING id, "resourceId", "functionId", "laneId", status, note`,
        [
          userId,
          resourceId,
          functionId,
          laneId,
          status,
          typeof input.note === 'string' ? input.note.trim() || null : null,
        ],
      );
      return rows[0];
    } catch (error) {
      if ((error as { code?: string }).code === '23505') {
        throw new ConflictException(
          'This function or lane already has a mapping or qualification in this BPMN process',
        );
      }
      throw error;
    }
  }

  async remove(
    projectId: string,
    resourceIdInput: unknown,
    mappingId: string,
    headers: RequestHeaders,
  ) {
    const resourceId = this.text(resourceIdInput, 'resourceId', 36);
    await this.assertProcessAccess(projectId, resourceId, headers, true);
    const rows = await this.db.query(
      `DELETE FROM organization_function_lane_mappings
        WHERE id = $1 AND "resourceId" = $2
        RETURNING id`,
      [mappingId, resourceId],
    );
    if (!rows.length) {
      throw new NotFoundException('Function/lane mapping not found');
    }
    return { deleted: true };
  }
}
