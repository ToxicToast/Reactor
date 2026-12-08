import { HierarchyService } from '@toxictoast/shared-kernel';
import type { CategoryAnemic } from '../anemics/index.js';
import type { CategoryRepository } from '../repositories/index.js';

/** Die Regeln stehen in shared-kernel; hier nur der Name für die Meldungen. */
export class CategoryHierarchyService extends HierarchyService<CategoryAnemic> {
  constructor(repository: CategoryRepository, maxDepth?: number) {
    super(repository, 'Category', maxDepth);
  }
}
