import {
  UpdateTitledUseCase,
  type DomainPersistence,
} from '@toxictoast/shared-application';
import type {
  WarehouseAnemic,
  WarehouseDomain,
  WarehouseFactory,
  WarehouseRepository,
} from '@toxictoast/foodfolio-domain';
import { FOODFOLIO_NAMES } from '../../constants/index.js';

export class UpdateWarehouseUseCase extends UpdateTitledUseCase<
  WarehouseAnemic,
  WarehouseDomain
> {
  constructor(
    factory: WarehouseFactory,
    repository: WarehouseRepository,
    persistence: DomainPersistence,
  ) {
    super(FOODFOLIO_NAMES.WAREHOUSE, factory, repository, persistence);
  }
}
