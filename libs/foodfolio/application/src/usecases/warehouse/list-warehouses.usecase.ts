import { ListTitledUseCase } from '@toxictoast/shared-application';
import type {
  WarehouseAnemic,
  WarehouseRepository,
} from '@toxictoast/foodfolio-domain';

export class ListWarehousesUseCase extends ListTitledUseCase<WarehouseAnemic> {
  constructor(repository: WarehouseRepository) {
    super(repository);
  }
}
