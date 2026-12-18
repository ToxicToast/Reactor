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
import { ensureEansFree } from '../../functions/index.js';

/** Inzwischen kann ein anderes Item eine EAN der Variante tragen; dann bleibt sie entfernt. */
export class RestoreItemVariantUseCase implements UseCase<
  ItemVariantIdInput,
  ItemAnemic
> {
  private readonly editor: AggregateEditor<ItemAnemic, ItemDomain>;

  constructor(
    factory: ItemFactory,
    private readonly items: ItemRepository,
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
    return this.editor.change(input.item_id, async (domain, anemic) => {
      const variant = anemic.variants.find((item) => {
        return item.id === input.variant_id;
      });
      const free = await ensureEansFree(
        this.items,
        variant?.eans ?? [],
        input.item_id,
      );
      if (free.isFailure) {
        return free;
      }
      return domain.restoreVariant(input.variant_id);
    });
  }
}
