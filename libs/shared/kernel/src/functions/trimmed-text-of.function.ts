import type { Nullable } from '@toxictoast/shared-types';

/** ein Text getrimmt; alles andere und leere Texte werden null */
export const trimmedTextOf = (value: unknown): Nullable<string> => {
  if (typeof value !== 'string') {
    return null;
  }
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
};
