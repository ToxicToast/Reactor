import type { YouTubeChannelAnemic } from '@toxictoast/youtube-domain';
import type { YouTubeUploadMetadata } from './youtube-upload-metadata.interface.js';
import type { YouTubeUploadSession } from './youtube-upload-session.interface.js';

/** erwartbare Fehler wirft der Uploader als PublishError (shared-application) */
export interface YouTubeUploader {
  /** liefert die Session-URL */
  createSession(
    channel: YouTubeChannelAnemic,
    metadata: YouTubeUploadMetadata,
    size: number,
  ): Promise<string>;
  querySession(
    channel: YouTubeChannelAnemic,
    sessionUrl: string,
    size: number,
  ): Promise<YouTubeUploadSession>;
  /** sendet die Bytes ab offset aus mediaUrl; liefert die Video-ID */
  upload(
    channel: YouTubeChannelAnemic,
    sessionUrl: string,
    mediaUrl: string,
    offset: number,
    size: number,
  ): Promise<string>;
}
