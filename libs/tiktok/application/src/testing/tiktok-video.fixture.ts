import type { TikTokVideo } from '../interfaces/index.js';

export const tiktokVideo = (
  id: string,
  overrides: Partial<TikTokVideo> = {},
): TikTokVideo => {
  return {
    video_id: id,
    caption: 'Der Flamer war vielleicht eine dumme Idee',
    share_url: `https://www.tiktok.com/@toxictoast/video/${id}`,
    published_at: new Date('2026-11-20T18:00:00Z'),
    duration_seconds: 42,
    views: 310,
    likes: 12,
    comments: 2,
    shares: 1,
    ...overrides,
  };
};
