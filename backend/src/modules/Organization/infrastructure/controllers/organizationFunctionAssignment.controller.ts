import {
  Body,
  Controller,
  Delete,
  Get,
  Headers,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { UseAcl } from '../../../../shared-kernel/modules/acl/infrastructure/acl.decorator';
import { UserGroup } from '../../../../shared-kernel/utils/UserGroup';
import { OrganizationFunctionAssignmentService } from '../../organizationFunctionAssignment.service';

type RequestHeaders = Record<string, string | undefined>;

// prettier-ignore
@Controller('organization')
@UseAcl([UserGroup.Admin])
export class OrganizationFunctionAssignmentController {
  constructor(private readonly organization: OrganizationFunctionAssignmentService) {}

  @Get('profiles')
  listProfiles() {
    return this.organization.listProfiles();
  }

  @Post('profiles')
  createProfile(
    @Body() body: { code?: unknown; title?: unknown; description?: unknown },
    @Headers() headers: RequestHeaders,
  ) {
    return this.organization.createProfile(body, headers);
  }

  @Patch('profiles/:profileId')
  updateProfile(
    @Param('profileId') profileId: string,
    @Body() body: { code?: unknown; title?: unknown; description?: unknown; active?: unknown },
  ) {
    return this.organization.updateProfile(profileId, body);
  }

  @Post('profiles/:profileId/functions')
  addProfileFunction(
    @Param('profileId') profileId: string,
    @Body() body: { functionId?: unknown; sortOrder?: unknown },
    @Headers() headers: RequestHeaders,
  ) {
    return this.organization.addProfileFunction(profileId, body, headers);
  }

  @Delete('profiles/:profileId/functions/:functionId')
  removeProfileFunction(
    @Param('profileId') profileId: string,
    @Param('functionId') functionId: string,
  ) {
    return this.organization.removeProfileFunction(profileId, functionId);
  }

  @Get('function-assignments')
  listAssignments(@Query('projectId') projectId?: string) {
    return this.organization.listAssignments(projectId);
  }

  @Post('function-assignments')
  createAssignment(
    @Body() body: {
      userId?: unknown;
      projectId?: unknown;
      startDate?: unknown;
      endDate?: unknown;
      isActing?: unknown;
      note?: unknown;
      functionIds?: unknown;
      functions?: unknown;
    },
    @Headers() headers: RequestHeaders,
  ) {
    return this.organization.createAssignment(body, headers);
  }

  @Patch('function-assignments/:assignmentId')
  updateAssignment(
    @Param('assignmentId') assignmentId: string,
    @Body() body: { endDate?: unknown },
  ) {
    return this.organization.updateAssignment(assignmentId, body);
  }
}
