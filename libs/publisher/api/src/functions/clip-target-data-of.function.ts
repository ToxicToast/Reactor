import type { ScheduledClipTargetInput } from '@toxictoast/contracts-grpc';
import {
  isYouTubePrivacy,
  YouTubePrivacies,
  type ClipTargetData,
} from '@toxictoast/publisher-domain';
import { invalidArgument } from '@toxictoast/shared-grpc';
import { reportPlatformOf } from './report-platform-of.function.js';

/** Länge und Pflichtfelder prüft die Domain; hier nur, was der Typ verlangt */
export const clipTargetDataOf = (
  target: ScheduledClipTargetInput,
  index: number,
): ClipTargetData => {
  const field = `targets[${index}]`;
  if (target.privacy !== undefined && !isYouTubePrivacy(target.privacy)) {
    throw invalidArgument(
      `${field}.privacy must be one of ${Object.values(YouTubePrivacies).join(', ')}`,
    );
  }
  return {
    platform: reportPlatformOf(target.platform, `${field}.platform`),
    title: target.title ?? null,
    caption: target.caption ?? null,
    privacy: target.privacy ?? null,
  };
};
