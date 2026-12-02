import type { ClipData } from '@toxictoast/publisher-domain';
import { TEST_NOW } from './test-domain-context.js';

export const clipData = (overrides: Partial<ClipData> = {}): ClipData => {
  return {
    filename: 'clip-013.mp4',
    mime_type: 'video/mp4',
    size: 40 * 1024 * 1024,
    publish_at: TEST_NOW,
    targets: [
      {
        platform: 'youtube',
        title: 'Der Flamer war eine dumme Idee',
        caption: null,
        privacy: 'public',
      },
      {
        platform: 'instagram',
        title: null,
        caption: '#warhammer',
        privacy: null,
      },
    ],
    ...overrides,
  };
};
