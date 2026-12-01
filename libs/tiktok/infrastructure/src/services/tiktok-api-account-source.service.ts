import type {
  TikTokAccountSource,
  TikTokProfile,
} from '@toxictoast/tiktok-application';
import type { TikTokAccountAnemic } from '@toxictoast/tiktok-domain';
import { TIKTOK_API_FIELDS, TIKTOK_API_PATHS } from '../constants/index.js';
import type { TikTokUserInfo } from '../data/index.js';
import { profileFromApi } from '../functions/index.js';
import type { TikTokApiClient } from './tiktok-api-client.service.js';
import type { TikTokConnection } from './tiktok-connection.service.js';

export class TikTokApiAccountSource implements TikTokAccountSource {
  constructor(
    private readonly connection: TikTokConnection,
    private readonly api: TikTokApiClient,
  ) {}

  async profile(account: TikTokAccountAnemic): Promise<TikTokProfile> {
    const info = await this.api.get<TikTokUserInfo>(
      TIKTOK_API_PATHS.USER_INFO,
      TIKTOK_API_FIELDS.USER,
      await this.connection.accessToken(account),
    );
    return profileFromApi(info.user ?? {});
  }
}
