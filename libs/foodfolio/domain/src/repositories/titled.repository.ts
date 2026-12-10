import type { Id, Repository } from '@toxictoast/shared-kernel';
import type { Nullable } from '@toxictoast/shared-types';
import type { TitledAnemic } from '../anemics/index.js';

export interface TitledRepository<TId extends Id<string>> extends Repository<
  TitledAnemic<TId>
> {
  /** nur nicht gelöschte, Groß- und Kleinschreibung egal: „Aldi“ und „ALDI“ sind derselbe Laden */
  findByTitle(title: string): Promise<Nullable<TitledAnemic<TId>>>;
}
