import { TIKTOK_API } from '../constants/index.js';

/**
 * Lange Ganzzahlen werden vorher zu Text, sonst runden sie. Kaputtes JSON
 * (z. B. eine HTML-Fehlerseite) wird zum leeren Objekt; die Prüfung danach schlägt dann an.
 */
export const tiktokBodyOf = <T extends object>(text: string): T => {
  try {
    return JSON.parse(
      text.replace(
        TIKTOK_API.BIG_INTEGER_PATTERN,
        TIKTOK_API.BIG_INTEGER_AS_TEXT,
      ),
    ) as T;
  } catch {
    return {} as T;
  }
};
