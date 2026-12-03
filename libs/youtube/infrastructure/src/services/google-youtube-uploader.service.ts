import {
  YouTubePublishError,
  YouTubeUploadStates,
  type YouTubeUploader,
  type YouTubeUploadMetadata,
  type YouTubeUploadSession,
} from '@toxictoast/youtube-application';
import type { YouTubeChannelAnemic } from '@toxictoast/youtube-domain';
import {
  HTTP_STATUSES,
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
    const response = await this.send(channel, YOUTUBE_UPLOAD.SESSION_URL, {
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
    });
    if (!response.ok) {
      throw youtubePublishErrorOf(response.status, await response.text());
    }
    const location = response.headers.get('location');
    if (!location) {
      throw new YouTubePublishError(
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
    const response = await this.send(channel, sessionUrl, {
      method: 'PUT',
      headers: { 'Content-Range': `bytes */${size}` },
      redirect: 'manual',
    });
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
    const media = await this.mediaFrom(mediaUrl, offset);
    const response = await this.send(channel, sessionUrl, {
      method: 'PUT',
      headers: {
        'Content-Length': `${size - offset}`,
        'Content-Range': `bytes ${offset}-${size - 1}/${size}`,
        'Content-Type': YOUTUBE_UPLOAD.VIDEO_CONTENT_TYPE,
      },
      body: media,
      redirect: 'manual',
      duplex: YOUTUBE_UPLOAD.DUPLEX,
    } as RequestInit);

    if (response.status === HTTP_STATUSES.RESUME_INCOMPLETE) {
      throw new YouTubePublishError(
        `${YOUTUBE_INFRASTRUCTURE_MESSAGES.UPLOAD_INCOMPLETE} ${confirmedOffsetOf(response.headers.get('range'))}`,
        true,
      );
    }
    if (
      response.status === HTTP_STATUSES.NOT_FOUND ||
      response.status === HTTP_STATUSES.GONE
    ) {
      throw new YouTubePublishError(
        YOUTUBE_INFRASTRUCTURE_MESSAGES.SESSION_GONE,
        true,
      );
    }
    if (!response.ok) {
      throw youtubePublishErrorOf(response.status, await response.text());
    }
    return this.videoIdOf(response);
  }

  /** Range ab offset; 206 bei Teilstück, 200 nur ab Byte 0 */
  private async mediaFrom(
    mediaUrl: string,
    offset: number,
  ): Promise<ReadableStream<Uint8Array>> {
    const response = await this.call(mediaUrl, {
      headers: { Range: `bytes=${offset}-` },
    });
    const usable =
      response.status === HTTP_STATUSES.PARTIAL_CONTENT ||
      (offset === 0 && response.status === HTTP_STATUSES.OK);
    if (!usable || !response.body) {
      throw new YouTubePublishError(
        response.status === HTTP_STATUSES.NOT_FOUND
          ? YOUTUBE_INFRASTRUCTURE_MESSAGES.MEDIA_MISSING
          : `${YOUTUBE_INFRASTRUCTURE_MESSAGES.MEDIA_UNAVAILABLE} (${response.status})`,
        response.status !== HTTP_STATUSES.NOT_FOUND,
      );
    }
    return response.body;
  }

  private async videoIdOf(response: Response): Promise<string> {
    const video = JSON.parse(await response.text()) as { id?: string };
    if (!video.id) {
      throw new YouTubePublishError(
        YOUTUBE_INFRASTRUCTURE_MESSAGES.NO_VIDEO_ID,
        true,
      );
    }
    return video.id;
  }

  /** frischer Access-Token aus der Connection; nur ein abgelehnter Token ist endgültig */
  private async send(
    channel: YouTubeChannelAnemic,
    url: string,
    init: RequestInit,
  ): Promise<Response> {
    let token: string | null | undefined;
    try {
      const client = await this.connection.use(channel);
      token = (await client.getAccessToken()).token;
    } catch (error: unknown) {
      if (isTokenRejected(error)) {
        throw new YouTubePublishError(
          YOUTUBE_INFRASTRUCTURE_MESSAGES.TOKEN_REJECTED,
          false,
        );
      }
      throw new YouTubePublishError(
        YOUTUBE_INFRASTRUCTURE_MESSAGES.TOKEN_REFRESH_FAILED,
        true,
      );
    }
    if (!token) {
      throw new YouTubePublishError(
        YOUTUBE_INFRASTRUCTURE_MESSAGES.NO_ACCESS_TOKEN,
        false,
      );
    }
    return this.call(url, {
      ...init,
      headers: {
        ...(init.headers as Record<string, string>),
        Authorization: `Bearer ${token}`,
      },
    });
  }

  private async call(url: string, init: RequestInit): Promise<Response> {
    try {
      return await this.fetcher(url, init);
    } catch {
      throw new YouTubePublishError(
        `${YOUTUBE_INFRASTRUCTURE_MESSAGES.NETWORK} ${new URL(url).host}`,
        true,
      );
    }
  }
}
