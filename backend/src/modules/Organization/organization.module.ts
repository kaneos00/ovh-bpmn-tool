import { Module } from '@nestjs/common';
import { ProjectContextModule } from '../ProjectContext/projectContext.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JobFunctionTypeOrmEntity } from '../JobArchitecture/infrastructure/entities/jobFunction.ormEntity';
import { OrganizationController } from './infrastructure/controllers/organization.controller';
import { OrganizationFunctionAssignmentController } from './infrastructure/controllers/organizationFunctionAssignment.controller';
import { OrganizationFunctionLaneMappingController } from './infrastructure/controllers/organizationFunctionLaneMapping.controller';
import { OrganizationAssignmentTypeOrmEntity } from './infrastructure/entities/organizationAssignment.ormEntity';
import { OrganizationFunctionAssignmentTypeOrmEntity } from './infrastructure/entities/organizationFunctionAssignment.ormEntity';
import { OrganizationFunctionLaneMappingTypeOrmEntity } from './infrastructure/entities/organizationFunctionLaneMapping.ormEntity';
import { OrganizationFunctionAssignmentFunctionTypeOrmEntity } from './infrastructure/entities/organizationFunctionAssignmentFunction.ormEntity';
import { OrganizationPositionFunctionTypeOrmEntity } from './infrastructure/entities/organizationPositionFunction.ormEntity';
import { OrganizationPositionRelationTypeOrmEntity } from './infrastructure/entities/organizationPositionRelation.ormEntity';
import { OrganizationPositionTypeOrmEntity } from './infrastructure/entities/organizationPosition.ormEntity';
import { OrganizationService } from './organization.service';
import { OrganizationFunctionAssignmentService } from './organizationFunctionAssignment.service';
import { OrganizationFunctionLaneMappingService } from './organizationFunctionLaneMapping.service';

@Module({
  imports: [
    ProjectContextModule,
    TypeOrmModule.forFeature([
      OrganizationPositionTypeOrmEntity,
      OrganizationAssignmentTypeOrmEntity,
      OrganizationPositionRelationTypeOrmEntity,
      OrganizationPositionFunctionTypeOrmEntity,
      OrganizationFunctionAssignmentTypeOrmEntity,
      OrganizationFunctionAssignmentFunctionTypeOrmEntity,
      OrganizationFunctionLaneMappingTypeOrmEntity,
      JobFunctionTypeOrmEntity,
    ]),
  ],
  controllers: [
    OrganizationController,
    OrganizationFunctionAssignmentController,
    OrganizationFunctionLaneMappingController,
  ],
  providers: [
    OrganizationService,
    OrganizationFunctionAssignmentService,
    OrganizationFunctionLaneMappingService,
  ],
  exports: [
    OrganizationService,
    OrganizationFunctionAssignmentService,
    OrganizationFunctionLaneMappingService,
  ],
})
export class OrganizationModule {}
