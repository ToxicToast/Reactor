import {
  DeleteTitledUseCase,
  type DomainPersistence,
} from '@toxictoast/shared-application';
import type {
  PackagingAnemic,
  PackagingDomain,
  PackagingFactory,
  PackagingRepository,
} from '@toxictoast/foodfolio-domain';
import { FOODFOLIO_NAMES } from '../../constants/index.js';

export class DeletePackagingUseCase extends DeleteTitledUseCase<
  PackagingAnemic,
  PackagingDomain
> {
  constructor(
    factory: PackagingFactory,
    repository: PackagingRepository,
    persistence: DomainPersistence,
  ) {
    super(FOODFOLIO_NAMES.PACKAGING, factory, repository, persistence);
  }
}
