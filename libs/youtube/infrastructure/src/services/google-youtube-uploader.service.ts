import { PublishError } from '@toxictoast/shared-application';
import { mediaRangeOf } from '@toxictoast/shared-storage';
import { HTTP_STATUSES, HTTP_TIMEOUTS } from '@toxictoast/shared-types';
import {
  YouTubeUploadStates,
  type YouTubeUploader,
  type YouTubeUploadMetadata,
  type YouTubeUploadSession,
} from '@toxictoast/youtube-application';
import type { YouTubeChannelAnemic } from '@toxictoast/youtube-domain';
import {
  YOUTUBE_INFRASTRUCTURE_MESSAGES,
  YOUTUBE_UPLOAD,
} from '../constants/index.js';
import {
  confirmedOffsetOf,
  isTokenRejected,
  youtubePublishErrorOf,
} from '../functions/index.js';
import type { YouTubeFetch } from '../types/index.js';
import type { YouTubeConnection } from './youtube-connection.service.js';

/**
 * Resumable Upload wie im alten Publisher. Die Bytes kommen per Range direkt
 * aus der vorsignierten S3-URL und gehen als Stream weiter; das Video liegt
 * nie ganz im Speicher.
 */
export class GoogleYouTubeUploader implements YouTubeUploader {
  constructor(
    private readonly connection: YouTubeConnection,
    private readonly fetcher: YouTubeFetch = fetch,
  ) {}

  async createSession(
    channel: YouTubeChannelAnemic,
    metadata: YouTubeUploadMetadata,
    size: number,
  ): Promise<string> {
    const response = await this.send(
      channel,
      YOUTUBE_UPLOAD.SESSION_URL,
      {
        method: 'POST',
        headers: {
          'Content-Type': YOUTUBE_UPLOAD.JSON_CONTENT_TYPE,
          'X-Upload-Content-Length': `${size}`,
          'X-Upload-Content-Type': YOUTUBE_UPLOAD.VIDEO_CONTENT_TYPE,
        },
        body: JSON.stringify({
          snippet: {
            title: metadata.title,
            ...(metadata.description
              ? { description: metadata.description }
              : {}),
          },
          status: {
            privacyStatus: metadata.privacy,
            selfDeclaredMadeForKids: false,
          },
        }),
      },
      HTTP_TIMEOUTS.API_MS,
    );
    if (!response.ok) {
      throw youtubePublishErrorOf(response.status, await response.text());
    }
    const location = response.headers.get('location');
    if (!location) {
      throw new PublishError(
        YOUTUBE_INFRASTRUCTURE_MESSAGES.NO_SESSION_URL,
        true,
      );
    }
    return location;
  }

  async querySession(
    channel: YouTubeChannelAnemic,
    sessionUrl: string,
    size: number,
  ): Promise<YouTubeUploadSession> {
    const response = await this.send(
      channel,
      sessionUrl,
      {
        method: 'PUT',
        headers: { 'Content-Range': `bytes */${size}` },
        redirect: 'manual',
      },
      HTTP_TIMEOUTS.API_MS,
    );
    if (response.status === HTTP_STATUSES.RESUME_INCOMPLETE) {
      return {
        state: YouTubeUploadStates.INCOMPLETE,
        next_offset: confirmedOffsetOf(response.headers.get('range')),
        video_id: null,
      };
    }
    if (
      response.status === HTTP_STATUSES.NOT_FOUND ||
      response.status === HTTP_STATUSES.GONE
    ) {
      return {
        state: YouTubeUploadStates.GONE,
        next_offset: 0,
        video_id: null,
      };
    }
    if (response.ok) {
      return {
        state: YouTubeUploadStates.COMPLETE,
        next_offset: size,
        video_id: await this.videoIdOf(response),
      };
    }
    throw youtubePublishErrorOf(response.status, await response.text());
  }

  async upload(
    channel: YouTubeChannelAnemic,
    sessionUrl: string,
    mediaUrl: string,
    offset: number,
    size: number,
  ): Promise<string> {
    const media = await mediaRangeOf(this.fetcher, mediaUrl, offset);
    const response = await this.send(
      channel,
      sessionUrl,
      {
        method: 'PUT',
        headers: {
          'Content-Length': `${size - offset}`,
          'Content-Range': `bytes ${offset}-${size - 1}/${size}`,
          'Content-Type': YOUTUBE_UPLOAD.VIDEO_CONTENT_TYPE,
        },
        body: media,
        redirect: 'manual',
        duplex: YOUTUBE_UPLOAD.DUPLEX,
      } as RequestInit,
      HTTP_TIMEOUTS.TRANSFER_MS,
    );

    if (response.status === HTTP_STATUSES.RESUME_INCOMPLETE) {
      throw new PublishError(
        `${YOUTUBE_INFRASTRUCTURE_MESSAGES.UPLOAD_INCOMPLETE} ${confirmedOffsetOf(response.headers.get('range'))}`,
        true,
      );
    }
    if (
      response.status === HTTP_STATUSES.NOT_FOUND ||
      response.status === HTTP_STATUSES.GONE
    ) {
      throw new PublishError(
        YOUTUBE_INFRASTRUCTURE_MESSAGES.SESSION_GONE,
        true,
      );
    }
    if (!response.ok) {
      throw youtubePublishErrorOf(response.status, await response.text());
    }
    return this.videoIdOf(response);
  }

  private async videoIdOf(response: Response): Promise<string> {
    const video = JSON.parse(await response.text()) as { id?: string };
    if (!video.id) {
      throw new PublishError(YOUTUBE_INFRASTRUCTURE_MESSAGES.NO_VIDEO_ID, true);
    }
    return video.id;
  }

  /** frischer Access-Token aus der Connection; nur ein abgelehnter Token ist endgültig */
  private async send(
    channel: YouTubeChannelAnemic,
    url: string,
    init: RequestInit,
    timeoutMs: number,
  ): Promise<Response> {
    let token: string | null | undefined;
    try {
      const client = await this.connection.use(channel);
      token = (await client.getAccessToken()).token;
    } catch (error: unknown) {
      if (isTokenRejected(error)) {
        throw new PublishError(
          YOUTUBE_INFRASTRUCTURE_MESSAGES.TOKEN_REJECTED,
          false,
        );
      }
      throw new PublishError(
        YOUTUBE_INFRASTRUCTURE_MESSAGES.TOKEN_REFRESH_FAILED,
        true,
      );
    }
    if (!token) {
      throw new PublishError(
        YOUTUBE_INFRASTRUCTURE_MESSAGES.NO_ACCESS_TOKEN,
        false,
      );
    }
    return this.call(
      url,
      {
        ...init,
        headers: {
          ...(init.headers as Record<string, string>),
          Authorization: `Bearer ${token}`,
        },
      },
      timeoutMs,
    );
  }

  /** ein Timeout landet hier wie jeder andere Netzfehler: später noch einmal */
  private async call(
    url: string,
    init: RequestInit,
    timeoutMs: number,
  ): Promise<Response> {
    try {
      return await this.fetcher(url, {
        ...init,
        signal: AbortSignal.timeout(timeoutMs),
      });
    } catch {
      throw new PublishError(
        `${YOUTUBE_INFRASTRUCTURE_MESSAGES.NETWORK} ${new URL(url).host}`,
        true,
      );
    }
  }
}
