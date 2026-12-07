import type { PublicationOutcome } from '../data/index.js';

export const failedOutcome = (
  error: string,
  retryable: boolean,
): PublicationOutcome => {
  return { remote_id: null, error, retryable };
};
