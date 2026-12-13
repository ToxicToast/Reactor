import { GetTitledUseCase } from '@toxictoast/shared-application';
import type {
  CategoryAnemic,
  CategoryRepository,
} from '@toxictoast/foodfolio-domain';
import { FOODFOLIO_NAMES } from '../../constants/index.js';

export class GetCategoryUseCase extends GetTitledUseCase<CategoryAnemic> {
  constructor(repository: CategoryRepository) {
    super(FOODFOLIO_NAMES.CATEGORY, repository);
  }
}
