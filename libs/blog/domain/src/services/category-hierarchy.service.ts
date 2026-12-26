import { HIERARCHY, HierarchyService } from '@toxictoast/shared-kernel';
import type { CategoryAnemic } from '../anemics/index.js';
import type { CategoryRepository } from '../repositories/index.js';

/** Die Regeln stehen in shared-kernel; hier nur der Name für die Meldungen. */
export class CategoryHierarchyService extends HierarchyService<CategoryAnemic> {
  /** maxDepth braucht einen Vorgabewert: provideClass zählt die Parameter über Function.length */
  constructor(
    repository: CategoryRepository,
    maxDepth: number = HIERARCHY.MAX_DEPTH,
  ) {
    super(repository, 'Category', maxDepth);
  }
}
