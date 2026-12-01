import type { Nullable } from '@toxictoast/shared-types';

/** Fehlerantwort der Graph API; der Token steht nie in der URL, also auch nie in der Meldung */
export class MetaGraphError extends Error {
  constructor(
    readonly status: number,
    readonly code: Nullable<number>,
    readonly subcode: Nullable<number>,
    message: string,
  ) {
    super(message);
    this.name = 'MetaGraphError';
  }
}
