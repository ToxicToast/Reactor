import { SocialPlatforms } from '@toxictoast/contracts-events';
import { z } from 'zod';

/** Pflichtfelder, Längen und gültige privacy je Plattform prüft der publisher-service */
export const ClipTargetInputSchema = z.object({
  platform: z.enum(SocialPlatforms),
  title: z.string().optional(),
  caption: z.string().optional(),
  privacy: z.string().trim().min(1).max(16).optional(),
});
