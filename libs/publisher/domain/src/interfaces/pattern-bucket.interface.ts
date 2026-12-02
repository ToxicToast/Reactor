import type { Nullable } from '@toxictoast/shared-types';

export interface PatternBucket {
  readonly key: string;
  readonly posts: number;
  /** davon mit Wert in Fenster und Kennzahl */
  readonly measured: number;
  readonly average: Nullable<number>;
  /** robuster als der Durchschnitt, wenn ein Beitrag durch die Decke geht */
  readonly median: Nullable<number>;
}
