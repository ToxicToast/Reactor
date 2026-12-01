import { ConnectedAccountDomain, type Result } from '@toxictoast/shared-kernel';
import type { TikTokAccountAnemic } from '../anemics/index.js';
import { TIKTOK_ACCOUNT_MESSAGES } from '../constants/index.js';
import type { TikTokAccountData } from '../data/index.js';
import {
  TikTokAccountEvents,
  type TikTokAccountEventPayload,
} from '../events/index.js';
import { normalizeTikTokAccountData } from '../functions/index.js';

export class TikTokAccountDomain extends ConnectedAccountDomain<
  TikTokAccountAnemic,
  TikTokAccountData,
  TikTokAccountEventPayload
> {
  protected readonly events = TikTokAccountEvents;
  protected readonly messages = TIKTOK_ACCOUNT_MESSAGES;

  protected normalize(data: TikTokAccountData): Result<TikTokAccountData> {
    return normalizeTikTokAccountData(data);
  }

  protected isSameAccount(data: TikTokAccountData): boolean {
    return data.open_id === this.state.open_id;
  }

  /** der Benutzername kann sich ändern, das Konto bleibt dasselbe */
  protected apply(data: TikTokAccountData): void {
    this.state.username = data.username;
  }

  protected override toEventPayload(): TikTokAccountEventPayload {
    return {
      id: this.state.id,
      open_id: this.state.open_id,
      username: this.state.username,
      scopes: [...this.state.scopes],
      connected: this.state.connected,
      created_at: this.state.created_at,
      updated_at: this.state.updated_at,
      deleted_at: this.state.deleted_at,
    };
  }
}
