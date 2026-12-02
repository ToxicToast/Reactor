import type { InstagramAccountAnemic } from '@toxictoast/instagram-domain';
import type { InstagramMedia } from './instagram-media.interface.js';

export interface InstagramMediaSource {
  /** alle Beiträge des Kontos, neueste zuerst */
  listMediaIds(account: InstagramAccountAnemic): Promise<Array<string>>;
  /** fehlende IDs fehlen auch in der Antwort */
  media(
    account: InstagramAccountAnemic,
    ids: ReadonlyArray<string>,
  ): Promise<Array<InstagramMedia>>;
}
