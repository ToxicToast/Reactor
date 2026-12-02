import type {
  InstagramAccountAnemic,
  InstagramAccountId,
} from '@toxictoast/instagram-domain';
import { INSTAGRAM_SCOPES } from '../constants/index.js';

export const INSTAGRAM_ID = '17841405822304914';
export const PAGE_ID = '134895793791914';

export const instagramAccountAnemic = (
  id: string,
  overrides: Partial<InstagramAccountAnemic> = {},
): InstagramAccountAnemic => {
  return {
    id: id as InstagramAccountId,
    instagram_id: INSTAGRAM_ID,
    username: 'toxictoastttv',
    page_id: PAGE_ID,
    scopes: [...INSTAGRAM_SCOPES].sort(),
    connected: true,
    created_at: new Date('2026-11-29T10:00:00Z'),
    updated_at: null,
    deleted_at: null,
    ...overrides,
  };
};
