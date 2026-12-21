import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JobFunctionTypeOrmEntity } from '../JobArchitecture/infrastructure/entities/jobFunction.ormEntity';
import { OrganizationController } from './infrastructure/controllers/organization.controller';
import { OrganizationFunctionAssignmentController } from './infrastructure/controllers/organizationFunctionAssignment.controller';
import { OrganizationAssignmentTypeOrmEntity } from './infrastructure/entities/organizationAssignment.ormEntity';
import { OrganizationFunctionAssignmentTypeOrmEntity } from './infrastructure/entities/organizationFunctionAssignment.ormEntity';
import { OrganizationFunctionAssignmentFunctionTypeOrmEntity } from './infrastructure/entities/organizationFunctionAssignmentFunction.ormEntity';
import { OrganizationPositionFunctionTypeOrmEntity } from './infrastructure/entities/organizationPositionFunction.ormEntity';
import { OrganizationPositionRelationTypeOrmEntity } from './infrastructure/entities/organizationPositionRelation.ormEntity';
import { OrganizationPositionTypeOrmEntity } from './infrastructure/entities/organizationPosition.ormEntity';
import { OrganizationService } from './organization.service';
import { OrganizationFunctionAssignmentService } from './organizationFunctionAssignment.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      OrganizationPositionTypeOrmEntity,
      OrganizationAssignmentTypeOrmEntity,
      OrganizationPositionRelationTypeOrmEntity,
      OrganizationPositionFunctionTypeOrmEntity,
      OrganizationFunctionAssignmentTypeOrmEntity,
      OrganizationFunctionAssignmentFunctionTypeOrmEntity,
      JobFunctionTypeOrmEntity,
    ]),
  ],
  controllers: [
    OrganizationController,
    OrganizationFunctionAssignmentController,
  ],
  providers: [OrganizationService, OrganizationFunctionAssignmentService],
  exports: [OrganizationService, OrganizationFunctionAssignmentService],
})
export class OrganizationModule {}
