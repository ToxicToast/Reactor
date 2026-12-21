import {
  AggregateEditor,
  ensureExists,
  type DomainPersistence,
  type UseCase,
} from '@toxictoast/shared-application';
import type {
  ItemRepository,
  ShoppingEntryAnemic,
  ShoppingEntryDomain,
  ShoppingEntryFactory,
  ShoppingEntryRepository,
} from '@toxictoast/foodfolio-domain';
import { Result } from '@toxictoast/shared-kernel';
import { FOODFOLIO_NAMES } from '../../constants/index.js';
import type { UpdateShoppingEntryInput } from '../../data/index.js';

export class UpdateShoppingEntryUseCase implements UseCase<
  UpdateShoppingEntryInput,
  ShoppingEntryAnemic
> {
  private readonly editor: AggregateEditor<
    ShoppingEntryAnemic,
    ShoppingEntryDomain
  >;

  constructor(
    factory: ShoppingEntryFactory,
    entries: ShoppingEntryRepository,
    private readonly items: ItemRepository,
    persistence: DomainPersistence,
  ) {
    this.editor = new AggregateEditor<ShoppingEntryAnemic, ShoppingEntryDomain>(
      FOODFOLIO_NAMES.SHOPPING_ENTRY,
      factory,
      entries,
      persistence,
    );
  }

  async execute(
    input: UpdateShoppingEntryInput,
  ): Promise<Result<ShoppingEntryAnemic>> {
    const item = await ensureExists(
      this.items,
      FOODFOLIO_NAMES.ITEM,
      input.item_id,
    );
    if (item.isFailure) {
      return Result.fail(item.error);
    }
    return this.editor.change(input.id, (domain) => domain.update(input));
  }
}
