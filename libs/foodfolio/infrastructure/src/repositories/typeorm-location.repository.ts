import type {
  LocationAnemic,
  LocationRepository,
} from '@toxictoast/foodfolio-domain';
import {
  TypeOrmTitledTreeRepository,
  type TransactionContext,
} from '@toxictoast/shared-persistence';
import type { DataSource } from 'typeorm';
import type { LocationRow } from '../interfaces/index.js';
import { LocationMapper } from '../mappers/index.js';
import { LocationSchema } from '../schemas/index.js';

export class TypeOrmLocationRepository
  extends TypeOrmTitledTreeRepository<LocationAnemic, LocationRow>
  implements LocationRepository
{
  constructor(dataSource: DataSource, context: TransactionContext) {
    super(dataSource, context, LocationSchema, new LocationMapper());
  }
}
