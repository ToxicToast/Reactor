import { SocialPlatforms } from '@toxictoast/contracts-events';

export const PLATFORM_LABELS: Readonly<Record<string, string>> = {
  [SocialPlatforms.YOUTUBE]: 'YouTube',
  [SocialPlatforms.INSTAGRAM]: 'Instagram',
  [SocialPlatforms.TIKTOK]: 'TikTok',
};
