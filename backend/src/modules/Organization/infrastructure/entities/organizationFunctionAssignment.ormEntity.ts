import { Column, Entity, Index } from 'typeorm';
import { AbstractEntity } from '../../../../shared-kernel/modules/infrastructure/db/abstract.entity';

@Entity('organization_function_assignments')
@Index('organization_function_assignments_user_dates_idx', [
  'userId',
  'startDate',
  'endDate',
])
@Index('organization_function_assignments_project_dates_idx', [
  'projectId',
  'startDate',
  'endDate',
])
export class OrganizationFunctionAssignmentTypeOrmEntity extends AbstractEntity {
  @Column({ type: 'uuid' })
  userId: string;

  @Column({ type: 'uuid', nullable: true })
  projectId: string | null;

  @Column({ type: 'date' })
  startDate: string;

  @Column({ type: 'date', nullable: true })
  endDate: string | null;

  @Column({ type: 'boolean', default: false })
  isActing: boolean;

  @Column({ type: 'text', nullable: true })
  note: string | null;
}
