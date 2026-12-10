import type { Anemic, Id } from '@toxictoast/shared-kernel';

/** Stammdaten, die nur einen Titel haben: Laden, Marke, Gebinde */
export interface TitledAnemic<TId extends Id<string>> extends Anemic<TId> {
  readonly title: string;
}
