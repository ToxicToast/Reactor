import type { TikTokAccountAnemic } from '@toxictoast/tiktok-domain';
import type { TikTokVideo } from './tiktok-video.interface.js';

export interface TikTokVideoSource {
  /** alle öffentlichen Videos des Kontos, neueste zuerst */
  listVideos(account: TikTokAccountAnemic): Promise<Array<TikTokVideo>>;
  /** fehlende IDs fehlen auch in der Antwort */
  videos(
    account: TikTokAccountAnemic,
    ids: ReadonlyArray<string>,
  ): Promise<Array<TikTokVideo>>;
}
