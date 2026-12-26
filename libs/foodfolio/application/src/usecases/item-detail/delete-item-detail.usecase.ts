import {
  AggregateEditor,
  INCLUDING_DELETED,
  type DomainPersistence,
  type UseCase,
} from '@toxictoast/shared-application';
import type {
  ItemDetailAnemic,
  ItemDetailDomain,
  ItemDetailFactory,
  ItemDetailRepository,
} from '@toxictoast/foodfolio-domain';
import type { Result } from '@toxictoast/shared-kernel';
import { FOODFOLIO_NAMES } from '../../constants/index.js';
import type { ItemDetailIdInput } from '../../data/index.js';

/** für falsch erfasste Einträge; ein verbrauchter Eintrag bleibt verbraucht */
export class DeleteItemDetailUseCase implements UseCase<
  ItemDetailIdInput,
  ItemDetailAnemic
> {
  private readonly editor: AggregateEditor<ItemDetailAnemic, ItemDetailDomain>;

  constructor(
    factory: ItemDetailFactory,
    details: ItemDetailRepository,
    persistence: DomainPersistence,
  ) {
    this.editor = new AggregateEditor<ItemDetailAnemic, ItemDetailDomain>(
      FOODFOLIO_NAMES.ITEM_DETAIL,
      factory,
      details,
      persistence,
    );
  }

  execute(input: ItemDetailIdInput): Promise<Result<ItemDetailAnemic>> {
    return this.editor.change(
      input.id,
      (domain) => domain.delete(),
      INCLUDING_DELETED,
    );
  }
}
