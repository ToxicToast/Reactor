import type { Optional } from '@toxictoast/shared-types';

/** was eine Integration für ein Ziel meldet: remote_id oder error */
export interface ClipPublishOutcome {
  readonly remote_id?: Optional<string>;
  readonly error?: Optional<string>;
  readonly retryable: boolean;
}
