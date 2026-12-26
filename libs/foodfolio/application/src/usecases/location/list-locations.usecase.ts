import { ListTitledUseCase } from '@toxictoast/shared-application';
import type {
  LocationAnemic,
  LocationRepository,
} from '@toxictoast/foodfolio-domain';

export class ListLocationsUseCase extends ListTitledUseCase<LocationAnemic> {
  constructor(repository: LocationRepository) {
    super(repository);
  }
}
