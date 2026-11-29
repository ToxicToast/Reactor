import { ConnectedAccountDomain, type Result } from '@toxictoast/shared-kernel';
import type { InstagramAccountAnemic } from '../anemics/index.js';
import { INSTAGRAM_ACCOUNT_MESSAGES } from '../constants/index.js';
import type { InstagramAccountData } from '../data/index.js';
import {
  InstagramAccountEvents,
  type InstagramAccountEventPayload,
} from '../events/index.js';
import { normalizeInstagramAccountData } from '../functions/index.js';

export class InstagramAccountDomain extends ConnectedAccountDomain<
  InstagramAccountAnemic,
  InstagramAccountData,
  InstagramAccountEventPayload
> {
  protected readonly events = InstagramAccountEvents;
  protected readonly messages = INSTAGRAM_ACCOUNT_MESSAGES;

  protected normalize(
    data: InstagramAccountData,
  ): Result<InstagramAccountData> {
    return normalizeInstagramAccountData(data);
  }

  protected isSameAccount(data: InstagramAccountData): boolean {
    return data.instagram_id === this.state.instagram_id;
  }

  /** Benutzername und verknüpfte Seite können sich ändern, das Konto bleibt dasselbe */
  protected apply(data: InstagramAccountData): void {
    this.state.username = data.username;
    this.state.page_id = data.page_id;
  }

  protected override toEventPayload(): InstagramAccountEventPayload {
    return {
      id: this.state.id,
      instagram_id: this.state.instagram_id,
      username: this.state.username,
      page_id: this.state.page_id,
      scopes: [...this.state.scopes],
      connected: this.state.connected,
      created_at: this.state.created_at,
      updated_at: this.state.updated_at,
      deleted_at: this.state.deleted_at,
    };
  }
}
