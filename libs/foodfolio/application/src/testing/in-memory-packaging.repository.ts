import { InMemoryTitledRepository } from '@toxictoast/shared-application/testing';
import type {
  PackagingAnemic,
  PackagingRepository,
} from '@toxictoast/foodfolio-domain';

export class InMemoryPackagingRepository
  extends InMemoryTitledRepository<PackagingAnemic>
  implements PackagingRepository {}
