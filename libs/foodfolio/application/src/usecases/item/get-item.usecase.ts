import { GetTitledUseCase } from '@toxictoast/shared-application';
import type { ItemAnemic, ItemRepository } from '@toxictoast/foodfolio-domain';
import { FOODFOLIO_NAMES } from '../../constants/index.js';

export class GetItemUseCase extends GetTitledUseCase<ItemAnemic> {
  constructor(repository: ItemRepository) {
    super(FOODFOLIO_NAMES.ITEM, repository);
  }
}
