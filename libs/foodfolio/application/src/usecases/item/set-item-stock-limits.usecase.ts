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
import type { SetItemStockLimitsInput } from '../../data/index.js';

export class SetItemStockLimitsUseCase implements UseCase<
  SetItemStockLimitsInput,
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

  execute(input: SetItemStockLimitsInput): Promise<Result<ItemAnemic>> {
    return this.editor.change(input.id, (domain) => {
      return domain.setStockLimits({
        min_sku: input.min_sku,
        max_sku: input.max_sku,
      });
    });
  }
}
