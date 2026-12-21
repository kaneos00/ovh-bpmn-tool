import { Column, Entity, Index } from 'typeorm';
import { AbstractEntity } from '../../../../shared-kernel/modules/infrastructure/db/abstract.entity';

export type OrganizationFunctionLaneMappingStatus =
  | 'mapped'
  | 'to_map'
  | 'not_applicable';

@Entity('organization_function_lane_mappings')
@Index(
  'organization_function_lane_mappings_resource_function_unique',
  ['resourceId', 'functionId'],
  { unique: true, where: '"functionId" IS NOT NULL' },
)
@Index(
  'organization_function_lane_mappings_resource_lane_unique',
  ['resourceId', 'laneId'],
  { unique: true, where: '"laneId" IS NOT NULL' },
)
export class OrganizationFunctionLaneMappingTypeOrmEntity extends AbstractEntity {
  @Column('uuid')
  resourceId: string;

  @Column({ type: 'uuid', nullable: true })
  functionId: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  laneId: string | null;

  @Column({ type: 'varchar', length: 32, default: 'mapped' })
  status: OrganizationFunctionLaneMappingStatus;

  @Column({ type: 'text', nullable: true })
  note: string | null;
}
