import { GetTitledUseCase } from '@toxictoast/shared-application';
import type {
  WarehouseAnemic,
  WarehouseRepository,
} from '@toxictoast/foodfolio-domain';
import { FOODFOLIO_NAMES } from '../../constants/index.js';

export class GetWarehouseUseCase extends GetTitledUseCase<WarehouseAnemic> {
  constructor(repository: WarehouseRepository) {
    super(FOODFOLIO_NAMES.WAREHOUSE, repository);
  }
}
