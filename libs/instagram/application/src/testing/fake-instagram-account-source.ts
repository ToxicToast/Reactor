import type {
  InstagramAccountSource,
  InstagramProfile,
} from '../interfaces/index.js';
import { INSTAGRAM_ID } from './instagram-account-anemic.fixture.js';

export class FakeInstagramAccountSource implements InstagramAccountSource {
  current: InstagramProfile = {
    instagram_id: INSTAGRAM_ID,
    username: 'toxictoastttv',
    name: 'ToxicToast',
    followers: 80,
    media_count: 30,
  };

  async profile(): Promise<InstagramProfile> {
    return this.current;
  }
}
