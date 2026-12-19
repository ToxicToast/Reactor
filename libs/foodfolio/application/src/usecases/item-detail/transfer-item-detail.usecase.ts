import {
  AggregateEditor,
  ensureExists,
  type DomainPersistence,
  type UseCase,
} from '@toxictoast/shared-application';
import type {
  ItemDetailAnemic,
  ItemDetailDomain,
  ItemDetailFactory,
  ItemDetailRepository,
  LocationRepository,
} from '@toxictoast/foodfolio-domain';
import { Result } from '@toxictoast/shared-kernel';
import { FOODFOLIO_NAMES } from '../../constants/index.js';
import type { TransferItemDetailInput } from '../../data/index.js';

export class TransferItemDetailUseCase implements UseCase<
  TransferItemDetailInput,
  ItemDetailAnemic
> {
  private readonly editor: AggregateEditor<ItemDetailAnemic, ItemDetailDomain>;

  constructor(
    factory: ItemDetailFactory,
    details: ItemDetailRepository,
    private readonly locations: LocationRepository,
    persistence: DomainPersistence,
  ) {
    this.editor = new AggregateEditor<ItemDetailAnemic, ItemDetailDomain>(
      FOODFOLIO_NAMES.ITEM_DETAIL,
      factory,
      details,
      persistence,
    );
  }

  async execute(
    input: TransferItemDetailInput,
  ): Promise<Result<ItemDetailAnemic>> {
    const location = await ensureExists(
      this.locations,
      FOODFOLIO_NAMES.LOCATION,
      input.location_id,
    );
    if (location.isFailure) {
      return Result.fail(location.error);
    }
    return this.editor.change(input.id, (domain) => {
      return domain.transfer(input.location_id);
    });
  }
}
