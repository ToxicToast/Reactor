import type { PayloadReader } from '@toxictoast/shared-kernel';
import type { DiscordEmbedField } from '@toxictoast/shared-webhooks-infrastructure';
import { CLIP_TARGET_STATUS_LABELS } from '../constants/clip-target-status-labels.constant.js';
import { PLATFORM_LABELS } from '../constants/platform-labels.constant.js';

/** Eine Zeile je Plattform: Status und, falls vorhanden, der letzte Fehler */
export const clipTargetField = (target: PayloadReader): DiscordEmbedField => {
  const platform = target.string('platform');
  const status = target.string('status');
  const label = CLIP_TARGET_STATUS_LABELS[status] ?? status;
  const error = target.nullableString('last_error');
  return {
    name: PLATFORM_LABELS[platform] ?? platform,
    value: error === null ? label : `${label}: ${error}`,
    inline: false,
  };
};
