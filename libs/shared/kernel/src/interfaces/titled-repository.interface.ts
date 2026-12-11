import type { Nullable } from '@toxictoast/shared-types';
import type { Repository } from './repository.interface.js';
import type { TitledAnemic } from './titled-anemic.interface.js';

export interface TitledRepository<
  TAnemic extends TitledAnemic,
> extends Repository<TAnemic> {
  /** nur nicht gelöschte, Groß- und Kleinschreibung egal */
  findByTitle(title: string): Promise<Nullable<TAnemic>>;
}
