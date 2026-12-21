import { Column, Entity, Index } from 'typeorm';
import { AbstractEntity } from '../../../../shared-kernel/modules/infrastructure/db/abstract.entity';

@Entity('organization_function_assignment_functions')
@Index(
  'organization_function_assignment_functions_unique',
  ['assignmentId', 'functionId'],
  { unique: true },
)
@Index('organization_function_assignment_functions_function_idx', [
  'functionId',
])
export class OrganizationFunctionAssignmentFunctionTypeOrmEntity extends AbstractEntity {
  @Column({ type: 'uuid' })
  assignmentId: string;

  @Column({ type: 'uuid' })
  functionId: string;

  // Null dates inherit the assignment period (solution A).
  // Explicit dates are reserved for per-function periods (solution B).
  @Column({ type: 'date', nullable: true })
  startDate: string | null;

  @Column({ type: 'date', nullable: true })
  endDate: string | null;
}
