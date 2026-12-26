import {
  CreateTitledTreeUseCase,
  type DomainPersistence,
} from '@toxictoast/shared-application';
import type {
  LocationAnemic,
  LocationData,
  LocationDomain,
  LocationFactory,
  LocationRepository,
} from '@toxictoast/foodfolio-domain';
import type { Result } from '@toxictoast/shared-kernel';
import { FOODFOLIO_NAMES } from '../../constants/index.js';
import { parentFrozen } from '../../functions/index.js';

export class CreateLocationUseCase extends CreateTitledTreeUseCase<
  LocationAnemic,
  LocationDomain,
  LocationData
> {
  constructor(
    factory: LocationFactory,
    private readonly locations: LocationRepository,
    persistence: DomainPersistence,
  ) {
    super(FOODFOLIO_NAMES.LOCATION, factory, locations, persistence);
  }

  /** unter einem gefrorenen Elternteil wird jeder neue Ort gefroren angelegt */
  override async execute(data: LocationData): Promise<Result<LocationAnemic>> {
    const frozen = await parentFrozen(this.locations, data.parent_id);
    return super.execute({ ...data, freezer: data.freezer || frozen });
  }
}
