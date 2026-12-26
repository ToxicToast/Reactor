import {
  ChangeTitledTreeParentUseCase,
  type DomainPersistence,
  type ChangeTitledTreeParentInput,
} from '@toxictoast/shared-application';
import type {
  LocationAnemic,
  LocationDomain,
  LocationFactory,
  LocationId,
  LocationRepository,
} from '@toxictoast/foodfolio-domain';
import type { Result } from '@toxictoast/shared-kernel';
import { FOODFOLIO_NAMES } from '../../constants/index.js';
import { parentFrozen } from '../../functions/index.js';

export class ChangeLocationParentUseCase extends ChangeTitledTreeParentUseCase<
  LocationAnemic,
  LocationDomain
> {
  constructor(
    factory: LocationFactory,
    private readonly locations: LocationRepository,
    persistence: DomainPersistence,
  ) {
    super(FOODFOLIO_NAMES.LOCATION, factory, locations, persistence);
  }

  /** unter einem gefrorenen Elternteil wird der Ort mit gefroren */
  protected override async applyMove(
    domain: LocationDomain,
    input: ChangeTitledTreeParentInput<LocationId>,
  ): Promise<Result<void>> {
    const frozen = await parentFrozen(this.locations, input.parent_id);
    return domain.changeParentBelow(input.parent_id, frozen);
  }
}
