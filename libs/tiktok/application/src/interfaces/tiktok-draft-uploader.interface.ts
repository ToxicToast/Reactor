import type { Nullable } from '@toxictoast/shared-types';
import type { TikTokAccountAnemic } from '@toxictoast/tiktok-domain';
import type { TikTokDraftStatus } from './tiktok-draft-status.interface.js';

/** erwartbare Fehler wirft der Uploader als PublishError (shared-application) */
export interface TikTokDraftUploader {
  /** lädt die ganze Datei hoch; liefert die publish_id */
  upload(
    account: TikTokAccountAnemic,
    mediaUrl: string,
    mimeType: string,
    size: number,
  ): Promise<string>;
  /** wartet, bis TikTok fertig ist; Zeitüberschreitung wirft */
  waitForInbox(
    account: TikTokAccountAnemic,
    publishId: string,
  ): Promise<TikTokDraftStatus>;
  /** die Video-ID, sobald der Entwurf öffentlich gepostet ist; sonst null */
  postIdOf(
    account: TikTokAccountAnemic,
    publishId: string,
  ): Promise<Nullable<string>>;
}
