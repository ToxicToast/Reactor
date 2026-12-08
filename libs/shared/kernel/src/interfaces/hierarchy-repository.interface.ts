import type { Nullable, Optional } from '@toxictoast/shared-types';
import type { HierarchicalAnemic } from './hierarchical-anemic.interface.js';

/** Nur, was die Baum-Prüfung braucht; jedes Repository eines Baums erfüllt das. */
export interface HierarchyRepository<TAnemic extends HierarchicalAnemic> {
  findById(
    id: TAnemic['id'],
    withDeleted?: Optional<boolean>,
  ): Promise<Nullable<TAnemic>>;
  findChildren(parentId: TAnemic['id']): Promise<Array<TAnemic>>;
}
