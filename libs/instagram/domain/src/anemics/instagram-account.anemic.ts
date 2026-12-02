import type { ConnectedAccountAnemic } from '@toxictoast/shared-kernel';
import type { InstagramAccountId } from '../types/index.js';

export interface InstagramAccountAnemic extends ConnectedAccountAnemic<InstagramAccountId> {
  /** ID des Instagram-Geschäftskontos (IG User), nur Ziffern */
  readonly instagram_id: string;
  /** ohne @ */
  readonly username: string;
  /** Facebook-Seite, über die der Page-Token läuft; nur Ziffern */
  readonly page_id: string;
}
