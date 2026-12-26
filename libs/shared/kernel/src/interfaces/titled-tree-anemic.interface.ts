import type { Id } from '../types/index.js';
import type { HierarchicalAnemic } from './hierarchical-anemic.interface.js';
import type { TitledAnemic } from './titled-anemic.interface.js';

/** Stammdaten mit Titel in einem Baum: der Titel ist nur unter demselben Elternteil eindeutig */
export interface TitledTreeAnemic<TId extends Id<string> = Id<string>>
  extends TitledAnemic<TId>, HierarchicalAnemic<TId> {}
