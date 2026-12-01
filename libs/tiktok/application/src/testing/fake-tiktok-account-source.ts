import type {
  TikTokAccountSource,
  TikTokProfile,
} from '../interfaces/index.js';
import { OPEN_ID } from './tiktok-account-anemic.fixture.js';

export class FakeTikTokAccountSource implements TikTokAccountSource {
  current: TikTokProfile = {
    open_id: OPEN_ID,
    username: 'toxictoast',
    display_name: 'ToxicToast',
    followers: 120,
    video_count: 25,
  };

  async profile(): Promise<TikTokProfile> {
    return this.current;
  }
}
