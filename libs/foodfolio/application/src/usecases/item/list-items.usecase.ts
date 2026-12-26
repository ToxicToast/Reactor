import { ListTitledUseCase } from '@toxictoast/shared-application';
import type { ItemAnemic, ItemRepository } from '@toxictoast/foodfolio-domain';

export class ListItemsUseCase extends ListTitledUseCase<ItemAnemic> {
  constructor(repository: ItemRepository) {
    super(repository);
  }
}
