import { InMemoryTitledTreeRepository } from '@toxictoast/shared-application/testing';
import type {
  CategoryAnemic,
  CategoryRepository,
} from '@toxictoast/foodfolio-domain';

export class InMemoryCategoryRepository
  extends InMemoryTitledTreeRepository<CategoryAnemic>
  implements CategoryRepository {}
