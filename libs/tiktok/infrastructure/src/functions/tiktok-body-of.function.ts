/** kaputtes JSON (z. B. eine HTML-Fehlerseite) wird zum leeren Objekt; die Prüfung danach schlägt dann an */
export const tiktokBodyOf = <T extends object>(text: string): T => {
  try {
    return JSON.parse(text) as T;
  } catch {
    return {} as T;
  }
};
