import {
  AggregateEditor,
  type DomainPersistence,
  type UseCase,
} from '@toxictoast/shared-application';
import type {
  LocationAnemic,
  LocationDomain,
  LocationFactory,
  LocationRepository,
} from '@toxictoast/foodfolio-domain';
import type { Result } from '@toxictoast/shared-kernel';
import { FOODFOLIO_NAMES } from '../../constants/index.js';
import type { SetLocationFreezerInput } from '../../data/index.js';
import { parentFrozen } from '../../functions/index.js';

export class SetLocationFreezerUseCase implements UseCase<
  SetLocationFreezerInput,
  LocationAnemic
> {
  private readonly editor: AggregateEditor<LocationAnemic, LocationDomain>;

  constructor(
    factory: LocationFactory,
    private readonly locations: LocationRepository,
    persistence: DomainPersistence,
  ) {
    this.editor = new AggregateEditor<LocationAnemic, LocationDomain>(
      FOODFOLIO_NAMES.LOCATION,
      factory,
      locations,
      persistence,
    );
  }

  execute(input: SetLocationFreezerInput): Promise<Result<LocationAnemic>> {
    return this.editor.change(input.id, async (domain, anemic) => {
      const frozen = await parentFrozen(this.locations, anemic.parent_id);
      return domain.setFreezer(input.freezer, frozen);
    });
  }
}
