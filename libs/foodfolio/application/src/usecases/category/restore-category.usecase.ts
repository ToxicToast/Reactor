import {
  RestoreTitledTreeUseCase,
  type DomainPersistence,
} from '@toxictoast/shared-application';
import type {
  CategoryAnemic,
  CategoryDomain,
  CategoryFactory,
  CategoryRepository,
} from '@toxictoast/foodfolio-domain';
import { FOODFOLIO_NAMES } from '../../constants/index.js';

export class RestoreCategoryUseCase extends RestoreTitledTreeUseCase<
  CategoryAnemic,
  CategoryDomain
> {
  constructor(
    factory: CategoryFactory,
    repository: CategoryRepository,
    persistence: DomainPersistence,
  ) {
    super(FOODFOLIO_NAMES.CATEGORY, factory, repository, persistence);
  }
}
