import type {
  TikTokAccountAnemic,
  TikTokAccountId,
} from '@toxictoast/tiktok-domain';
import { TIKTOK_SCOPES } from '../constants/index.js';

export const OPEN_ID = '723f24d7-e717-40f8-a2b6-cb8464cd23b4';

export const tiktokAccountAnemic = (
  id: string,
  overrides: Partial<TikTokAccountAnemic> = {},
): TikTokAccountAnemic => {
  return {
    id: id as TikTokAccountId,
    open_id: OPEN_ID,
    username: 'toxictoast',
    scopes: [...TIKTOK_SCOPES].sort(),
    connected: true,
    created_at: new Date('2026-12-01T10:00:00Z'),
    updated_at: null,
    deleted_at: null,
    ...overrides,
  };
};
