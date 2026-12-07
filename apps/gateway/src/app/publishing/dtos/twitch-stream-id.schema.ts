import { z } from 'zod';

/** Twitch-Stream-IDs sind Ziffernfolgen; die Domain prüft noch einmal */
export const TwitchStreamIdSchema = z.string().regex(/^\d{1,64}$/);
