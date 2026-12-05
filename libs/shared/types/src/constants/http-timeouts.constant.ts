import { TIME_MS } from './time.constant.js';

/** abgelaufen bricht fetch mit TimeoutError ab; die Integrationen werten das als Netzfehler */
export const HTTP_TIMEOUTS = {
  /** einzelne API-Aufrufe ohne große Bodies */
  API_MS: 30 * TIME_MS.SECOND,
  /** Datei lesen oder hochladen, Body eingeschlossen; unter der Lease von 30 Minuten */
  TRANSFER_MS: 20 * TIME_MS.MINUTE,
} as const;
