import type { PublicationOutcome } from '../data/index.js';
import { PublishError } from '../errors/index.js';
import { failedOutcome } from './failed-outcome.function.js';

/** erwartbare Fehler werden zum Ergebnis; alles andere wirft weiter und landet als gRPC-Fehler beim Cronjob */
export const failedOutcomeOf = (error: unknown): PublicationOutcome => {
  if (error instanceof PublishError) {
    return failedOutcome(error.message, error.retryable);
  }
  throw error;
};
