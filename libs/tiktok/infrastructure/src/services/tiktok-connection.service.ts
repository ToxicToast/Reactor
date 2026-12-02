import type {
  OAuthToken,
  OAuthTokenStore,
} from '@toxictoast/shared-application';
import {
  NotFoundError,
  ValidationError,
  type Clock,
} from '@toxictoast/shared-kernel';
import type {
  TikTokAccountAnemic,
  TikTokAccountId,
} from '@toxictoast/tiktok-domain';
import {
  TIKTOK_INFRASTRUCTURE_MESSAGES,
  TIKTOK_INFRASTRUCTURE_NAMES,
} from '../constants/index.js';
import { isTokenDue } from '../functions/index.js';
import type { TikTokTokenRefresher } from '../interfaces/index.js';

/**
 * Access-Token aus dem Store. Kurz vor Ablauf wird er erneuert und samt neuem
 * Refresh-Token sofort abgelegt; der alte Refresh-Token ist danach verbraucht.
 */
export class TikTokConnection {
  private readonly refreshing = new Map<TikTokAccountId, Promise<string>>();

  constructor(
    private readonly tokens: OAuthTokenStore<TikTokAccountId>,
    private readonly refresher: TikTokTokenRefresher,
    private readonly clock: Clock,
  ) {}

  async accessToken(account: TikTokAccountAnemic): Promise<string> {
    const token = await this.tokens.find(account.id);
    if (!token) {
      throw new NotFoundError(
        TIKTOK_INFRASTRUCTURE_NAMES.TOKEN,
        account.open_id,
      );
    }
    if (!isTokenDue(token, this.clock.now())) {
      return token.access_token;
    }
    return this.refreshOnce(account, token);
  }

  /** gleichzeitige Aufrufe teilen sich einen Refresh, sonst entwertet der zweite den Token des ersten */
  private refreshOnce(
    account: TikTokAccountAnemic,
    token: OAuthToken,
  ): Promise<string> {
    const running = this.refreshing.get(account.id);
    if (running) {
      return running;
    }
    const refresh = this.refresh(account, token).finally(() => {
      this.refreshing.delete(account.id);
    });
    this.refreshing.set(account.id, refresh);
    return refresh;
  }

  private async refresh(
    account: TikTokAccountAnemic,
    token: OAuthToken,
  ): Promise<string> {
    if (!token.refresh_token) {
      throw new ValidationError(
        TIKTOK_INFRASTRUCTURE_MESSAGES.REFRESH_REJECTED,
      );
    }
    const renewed = await this.refresher.refresh(token.refresh_token);
    await this.tokens.save(account.id, renewed);
    return renewed.access_token;
  }
}
