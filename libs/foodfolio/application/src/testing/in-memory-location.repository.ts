import { InMemoryTitledTreeRepository } from '@toxictoast/shared-application/testing';
import type {
  LocationAnemic,
  LocationRepository,
} from '@toxictoast/foodfolio-domain';

export class InMemoryLocationRepository
  extends InMemoryTitledTreeRepository<LocationAnemic>
  implements LocationRepository {}
