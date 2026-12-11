import type { Id } from '../types/index.js';
import type { Anemic } from './anemic.interface.js';

/** Stammdaten, die nur aus einem Titel bestehen */
export interface TitledAnemic<
  TId extends Id<string> = Id<string>,
> extends Anemic<TId> {
  readonly title: string;
}
