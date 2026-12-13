import { GetTitledUseCase } from '@toxictoast/shared-application';
import type {
  LocationAnemic,
  LocationRepository,
} from '@toxictoast/foodfolio-domain';
import { FOODFOLIO_NAMES } from '../../constants/index.js';

export class GetLocationUseCase extends GetTitledUseCase<LocationAnemic> {
  constructor(repository: LocationRepository) {
    super(FOODFOLIO_NAMES.LOCATION, repository);
  }
}
