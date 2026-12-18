import {
  AggregateEditor,
  type DomainPersistence,
  type UseCase,
} from '@toxictoast/shared-application';
import type {
  ItemAnemic,
  ItemDomain,
  ItemFactory,
  ItemRepository,
} from '@toxictoast/foodfolio-domain';
import type { Result } from '@toxictoast/shared-kernel';
import { FOODFOLIO_NAMES } from '../../constants/index.js';
import type { ItemVariantIdInput } from '../../data/index.js';

export class RemoveItemVariantUseCase implements UseCase<
  ItemVariantIdInput,
  ItemAnemic
> {
  private readonly editor: AggregateEditor<ItemAnemic, ItemDomain>;

  constructor(
    factory: ItemFactory,
    items: ItemRepository,
    persistence: DomainPersistence,
  ) {
    this.editor = new AggregateEditor<ItemAnemic, ItemDomain>(
      FOODFOLIO_NAMES.ITEM,
      factory,
      items,
      persistence,
    );
  }

  execute(input: ItemVariantIdInput): Promise<Result<ItemAnemic>> {
    return this.editor.change(input.item_id, (domain) => {
      return domain.removeVariant(input.variant_id);
    });
  }
}
