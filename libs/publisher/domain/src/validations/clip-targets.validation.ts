import { Result, ValidationError } from '@toxictoast/shared-kernel';
import {
  CLIP_LIMITS,
  CLIP_MESSAGES,
  Platforms,
  REPORT_PATTERNS,
  YouTubePrivacies,
} from '../constants/index.js';
import type { ClipTargetData } from '../data/index.js';

/** erwartet bereits getrimmte Texte; leere Texte sind null */
export class ValidateClipTargets {
  constructor(private readonly targets: ReadonlyArray<ClipTargetData>) {}

  validate(): Result<void> {
    if (this.targets.length === 0) {
      return Result.fail(new ValidationError(CLIP_MESSAGES.NO_TARGETS));
    }
    const platforms = new Set(this.targets.map((target) => target.platform));
    if (platforms.size !== this.targets.length) {
      return Result.fail(new ValidationError(CLIP_MESSAGES.DUPLICATE_TARGET));
    }
    for (const target of this.targets) {
      const message = this.problemOf(target);
      if (message !== null) {
        return Result.fail(new ValidationError(message));
      }
    }
    return Result.ok();
  }

  private problemOf(target: ClipTargetData): string | null {
    switch (target.platform) {
      case Platforms.YOUTUBE:
        if (
          target.title === null ||
          target.title.length > CLIP_LIMITS.YOUTUBE_TITLE_MAX
        ) {
          return CLIP_MESSAGES.YOUTUBE_TITLE;
        }
        if (
          target.caption !== null &&
          target.caption.length > CLIP_LIMITS.YOUTUBE_DESCRIPTION_MAX
        ) {
          return CLIP_MESSAGES.YOUTUBE_DESCRIPTION;
        }
        if (
          target.privacy === null ||
          !(Object.values(YouTubePrivacies) as ReadonlyArray<string>).includes(
            target.privacy,
          )
        ) {
          return CLIP_MESSAGES.YOUTUBE_PRIVACY;
        }
        return null;
      case Platforms.INSTAGRAM:
        if (target.title !== null || target.privacy !== null) {
          return CLIP_MESSAGES.INSTAGRAM_EXTRA;
        }
        if (
          target.caption !== null &&
          target.caption.length > CLIP_LIMITS.INSTAGRAM_CAPTION_MAX
        ) {
          return CLIP_MESSAGES.INSTAGRAM_CAPTION;
        }
        if (
          target.caption !== null &&
          [...target.caption.matchAll(REPORT_PATTERNS.HASHTAG)].length >
            CLIP_LIMITS.INSTAGRAM_HASHTAGS_MAX
        ) {
          return CLIP_MESSAGES.INSTAGRAM_HASHTAGS;
        }
        return null;
      case Platforms.TIKTOK:
        if (
          target.title !== null ||
          target.caption !== null ||
          target.privacy !== null
        ) {
          return CLIP_MESSAGES.TIKTOK_TEXT;
        }
        return null;
    }
  }
}
