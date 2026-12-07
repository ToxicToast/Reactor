import { Result, ValidationError } from '@toxictoast/shared-kernel';
import type { Nullable } from '@toxictoast/shared-types';
import { CLIP_LIMITS, CLIP_MESSAGES } from '../constants/index.js';

/** null ist erlaubt: keinem Stream zugeordnet */
export class ValidateTwitchStreamId {
  constructor(private readonly streamId: Nullable<string>) {}

  validate(): Result<void> {
    if (
      this.streamId !== null &&
      !CLIP_LIMITS.TWITCH_STREAM_ID_PATTERN.test(this.streamId)
    ) {
      return Result.fail(new ValidationError(CLIP_MESSAGES.TWITCH_STREAM_ID));
    }
    return Result.ok();
  }
}
