import { ListTitledUseCase } from '@toxictoast/shared-application';
import type {
  CategoryAnemic,
  CategoryRepository,
} from '@toxictoast/foodfolio-domain';

export class ListCategoriesUseCase extends ListTitledUseCase<CategoryAnemic> {
  constructor(repository: CategoryRepository) {
    super(repository);
  }
}
