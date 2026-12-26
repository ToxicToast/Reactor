import type { Optional } from '@toxictoast/shared-types';

/** so sehen Stammdaten mit Titel in jeder Proto-Message aus */
export interface TitledProto {
  readonly id: string;
  readonly title: string;
  readonly created_at: string;
  readonly updated_at: Optional<string>;
  readonly deleted_at: Optional<string>;
}
