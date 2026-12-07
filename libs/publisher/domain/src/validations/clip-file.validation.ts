import { Result, ValidationError } from '@toxictoast/shared-kernel';
import { CLIP_LIMITS, CLIP_MESSAGES } from '../constants/index.js';

export class ValidateClipFile {
  constructor(
    private readonly filename: string,
    private readonly mimeType: string,
    private readonly size: number,
  ) {}

  validate(): Result<void> {
    if (
      this.filename.length === 0 ||
      this.filename.length > CLIP_LIMITS.FILENAME_MAX
    ) {
      return Result.fail(new ValidationError(CLIP_MESSAGES.FILENAME));
    }
    if (
      !(CLIP_LIMITS.MIME_TYPES as ReadonlyArray<string>).includes(this.mimeType)
    ) {
      return Result.fail(new ValidationError(CLIP_MESSAGES.MIME_TYPE));
    }
    if (
      !Number.isInteger(this.size) ||
      this.size <= 0 ||
      this.size > CLIP_LIMITS.MAX_SIZE_BYTES
    ) {
      return Result.fail(new ValidationError(CLIP_MESSAGES.SIZE));
    }
    return Result.ok();
  }
}
