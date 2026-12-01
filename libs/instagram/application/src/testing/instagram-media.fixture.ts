import type { InstagramMedia } from '../interfaces/index.js';

export const instagramMedia = (
  id: string,
  overrides: Partial<InstagramMedia> = {},
): InstagramMedia => {
  return {
    media_id: id,
    product_type: 'REELS',
    caption: 'Der Flamer war vielleicht eine dumme Idee',
    permalink: `https://www.instagram.com/reel/${id}/`,
    published_at: new Date('2026-11-20T18:00:00Z'),
    likes: 5,
    comments: 1,
    ...overrides,
  };
};
