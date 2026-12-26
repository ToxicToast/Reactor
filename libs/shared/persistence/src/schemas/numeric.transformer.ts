import type { Nullable } from '@toxictoast/shared-types';
import type { ValueTransformer } from 'typeorm';

/** Postgres liefert numeric als Text, damit keine Stellen verloren gehen; im Code ist es eine Zahl */
export const numericTransformer: ValueTransformer = {
  to: (value: Nullable<number>): Nullable<number> => {
    return value;
  },
  from: (value: Nullable<string>): Nullable<number> => {
    return value === null ? null : Number(value);
  },
};
