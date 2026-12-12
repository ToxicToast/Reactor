import { InMemoryTitledRepository } from '@toxictoast/shared-application/testing';
import type {
  WarehouseAnemic,
  WarehouseRepository,
} from '@toxictoast/foodfolio-domain';

export class InMemoryWarehouseRepository
  extends InMemoryTitledRepository<WarehouseAnemic>
  implements WarehouseRepository {}
