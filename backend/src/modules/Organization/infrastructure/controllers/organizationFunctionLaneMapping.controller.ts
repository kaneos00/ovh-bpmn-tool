import {
  Body,
  Controller,
  Delete,
  Get,
  Headers,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import { UseAcl } from '../../../../shared-kernel/modules/acl/infrastructure/acl.decorator';
import { UserGroup } from '../../../../shared-kernel/utils/UserGroup';
import { OrganizationFunctionLaneMappingService } from '../../organizationFunctionLaneMapping.service';

type RequestHeaders = Record<string, string | undefined>;

@Controller('projects/:projectId/organization-function-lane-mappings')
export class OrganizationFunctionLaneMappingController {
  constructor(
    private readonly mappings: OrganizationFunctionLaneMappingService,
  ) {}

  @Get()
  @UseAcl()
  list(
    @Param('projectId') projectId: string,
    @Query('resourceId') resourceId: string,
    @Headers() headers: RequestHeaders,
  ) {
    return this.mappings.list(projectId, resourceId, headers);
  }

  @Post()
  @UseAcl([UserGroup.RW])
  create(
    @Param('projectId') projectId: string,
    @Body()
    body: {
      resourceId?: string;
      functionId?: string | null;
      laneId?: string | null;
      status?: 'mapped' | 'to_map' | 'not_applicable';
      note?: string | null;
    },
    @Headers() headers: RequestHeaders,
  ) {
    return this.mappings.create(projectId, body, headers);
  }

  @Delete(':mappingId')
  @UseAcl([UserGroup.RW])
  remove(
    @Param('projectId') projectId: string,
    @Query('resourceId') resourceId: string,
    @Param('mappingId') mappingId: string,
    @Headers() headers: RequestHeaders,
  ) {
    return this.mappings.remove(projectId, resourceId, mappingId, headers);
  }
}
