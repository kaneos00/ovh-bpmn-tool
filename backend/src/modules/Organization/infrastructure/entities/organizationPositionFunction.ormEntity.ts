import { Column, Entity, Index } from 'typeorm';
import { AbstractEntity } from '../../../../shared-kernel/modules/infrastructure/db/abstract.entity';

@Entity('organization_position_functions')
@Index('organization_position_functions_function_unique', ['functionId'], {
  unique: true,
})
@Index('organization_position_functions_position_order_idx', [
  'positionId',
  'sortOrder',
])
export class OrganizationPositionFunctionTypeOrmEntity extends AbstractEntity {
  @Column({ type: 'uuid' })
  positionId: string;

  @Column({ type: 'uuid' })
  functionId: string;

  @Column({ type: 'integer', default: 0 })
  sortOrder: number;
}
