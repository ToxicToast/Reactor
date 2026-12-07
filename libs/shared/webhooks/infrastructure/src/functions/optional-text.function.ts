import type { Optional } from '@toxictoast/shared-types';

/** Leere Texte (Cheer-Nachricht, Einlösungs-Eingabe, Beschreibung) lassen das Feld weg. */
export const optionalText = (text: string): Optional<string> => {
  const trimmed = text.trim();
  return trimmed.length === 0 ? undefined : trimmed;
};
