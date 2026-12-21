import {
  AggregateEditor,
  INCLUDING_DELETED,
  type DomainPersistence,
  type UseCase,
} from '@toxictoast/shared-application';
import type {
  ShoppingEntryAnemic,
  ShoppingEntryDomain,
  ShoppingEntryFactory,
  ShoppingEntryRepository,
} from '@toxictoast/foodfolio-domain';
import type { Result } from '@toxictoast/shared-kernel';
import { FOODFOLIO_NAMES } from '../../constants/index.js';
import type { ShoppingEntryIdInput } from '../../data/index.js';

export class RestoreShoppingEntryUseCase implements UseCase<
  ShoppingEntryIdInput,
  ShoppingEntryAnemic
> {
  private readonly editor: AggregateEditor<
    ShoppingEntryAnemic,
    ShoppingEntryDomain
  >;

  constructor(
    factory: ShoppingEntryFactory,
    entries: ShoppingEntryRepository,
    persistence: DomainPersistence,
  ) {
    this.editor = new AggregateEditor<ShoppingEntryAnemic, ShoppingEntryDomain>(
      FOODFOLIO_NAMES.SHOPPING_ENTRY,
      factory,
      entries,
      persistence,
    );
  }

  execute(input: ShoppingEntryIdInput): Promise<Result<ShoppingEntryAnemic>> {
    return this.editor.change(
      input.id,
      (domain) => domain.restore(),
      INCLUDING_DELETED,
    );
  }
}
