import {
  AggregateEditor,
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
import { NotFoundError, Result } from '@toxictoast/shared-kernel';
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
    const location = await this.locations.findById(input.location_id);
    if (!location) {
      return Result.fail(
        new NotFoundError(FOODFOLIO_NAMES.LOCATION, input.location_id),
      );
    }
    return this.editor.change(input.id, (domain) => {
      return domain.transfer(location.id, location.title);
    });
  }
}
