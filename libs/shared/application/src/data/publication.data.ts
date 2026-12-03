import type { Nullable } from '@toxictoast/shared-types';

/** was eine Integration für ein Ziel meldet: entweder remote_id oder error */
export interface PublicationOutcome {
  readonly remote_id: Nullable<string>;
  readonly error: Nullable<string>;
  /** nur bei error: lohnt ein späterer Versuch? */
  readonly retryable: boolean;
}
