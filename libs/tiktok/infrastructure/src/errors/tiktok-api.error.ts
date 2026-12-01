import type { Nullable } from '@toxictoast/shared-types';

/** Fehlerantwort der TikTok API; der Token steht nie in der URL, also auch nie in der Meldung */
export class TikTokApiError extends Error {
  constructor(
    readonly status: number,
    /** error.code der API oder error des Token-Endpunkts */
    readonly code: Nullable<string>,
    readonly logId: Nullable<string>,
    message: string,
  ) {
    super(message);
    this.name = 'TikTokApiError';
  }
}
