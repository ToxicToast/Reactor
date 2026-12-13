import {
  RestoreTitledTreeUseCase,
  type DomainPersistence,
} from '@toxictoast/shared-application';
import type {
  LocationAnemic,
  LocationDomain,
  LocationFactory,
  LocationRepository,
} from '@toxictoast/foodfolio-domain';
import { FOODFOLIO_NAMES } from '../../constants/index.js';

export class RestoreLocationUseCase extends RestoreTitledTreeUseCase<
  LocationAnemic,
  LocationDomain
> {
  constructor(
    factory: LocationFactory,
    repository: LocationRepository,
    persistence: DomainPersistence,
  ) {
    super(FOODFOLIO_NAMES.LOCATION, factory, repository, persistence);
  }
}
