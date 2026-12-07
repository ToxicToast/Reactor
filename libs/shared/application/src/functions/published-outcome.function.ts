import type { PublicationOutcome } from '../data/index.js';

export const publishedOutcome = (remoteId: string): PublicationOutcome => {
  return { remote_id: remoteId, error: null, retryable: false };
};
