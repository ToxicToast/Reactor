import type { Nullable } from '@toxictoast/shared-types';
import type { HierarchyRepository } from './hierarchy-repository.interface.js';
import type { Repository } from './repository.interface.js';
import type { TitledTreeAnemic } from './titled-tree-anemic.interface.js';

export interface TitledTreeRepository<TAnemic extends TitledTreeAnemic>
  extends Repository<TAnemic>, HierarchyRepository<TAnemic> {
  /** nur nicht gelöschte unter demselben Elternteil, Groß- und Kleinschreibung egal */
  findByTitleUnder(
    parentId: Nullable<TAnemic['id']>,
    title: string,
  ): Promise<Nullable<TAnemic>>;
}
