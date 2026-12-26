import { PublishError } from '@toxictoast/shared-application';
import { mediaRangeOf } from '@toxictoast/shared-storage';
import { errorMessage, wait, type Sleep } from '@toxictoast/shared-system';
import {
  HTTP_STATUSES,
  HTTP_TIMEOUTS,
  type HttpFetch,
  type Nullable,
} from '@toxictoast/shared-types';
import type {
  TikTokDraftStatus,
  TikTokDraftUploader,
} from '@toxictoast/tiktok-application';
import type { TikTokAccountAnemic } from '@toxictoast/tiktok-domain';
import {
  TIKTOK_API_PATHS,
  TIKTOK_INFRASTRUCTURE_MESSAGES,
  TIKTOK_UPLOAD,
} from '../constants/index.js';
import type {
  TikTokInboxInit,
  TikTokInboxInitRequest,
  TikTokPublishStatus,
  TikTokPublishStatusRequest,
} from '../data/index.js';
import {
  draftStatusOf,
  tiktokPublishErrorOf,
  uploadChunksOf,
} from '../functions/index.js';
import type { TikTokUploadChunk } from '../interfaces/index.js';
import type { TikTokApiClient } from './tiktok-api-client.service.js';
import type { TikTokConnection } from './tiktok-connection.service.js';

/**
 * Entwurf in die Inbox über die Content Posting API: init mit FILE_UPLOAD,
 * dann die Stücke nacheinander, jedes per Range direkt aus S3 gestreamt.
 */
export class TikTokInboxDraftUploader implements TikTokDraftUploader {
  constructor(
    private readonly connection: TikTokConnection,
    private readonly api: TikTokApiClient,
    private readonly fetcher: HttpFetch<string> = fetch,
    private readonly sleep: Sleep = wait,
  ) {}

  async upload(
    account: TikTokAccountAnemic,
    mediaUrl: string,
    mimeType: string,
    size: number,
  ): Promise<string> {
    return this.guarded(async () => {
      const chunks = uploadChunksOf(size);
      const request: TikTokInboxInitRequest = {
        source_info: {
          source: TIKTOK_UPLOAD.SOURCE_FILE_UPLOAD,
          video_size: size,
          chunk_size: chunks[0].last - chunks[0].first + 1,
          total_chunk_count: chunks.length,
        },
      };
      const init = await this.api.post<TikTokInboxInit>(
        TIKTOK_API_PATHS.INBOX_VIDEO_INIT,
        [],
        request,
        await this.connection.accessToken(account),
      );
      if (!init.publish_id || !init.upload_url) {
        throw new PublishError(
          TIKTOK_INFRASTRUCTURE_MESSAGES.NO_UPLOAD_URL,
          true,
        );
      }
      for (const [index, chunk] of chunks.entries()) {
        await this.sendChunk(
          init.upload_url,
          mediaUrl,
          mimeType,
          chunk,
          size,
          index === chunks.length - 1,
        );
      }
      return init.publish_id;
    });
  }

  async waitForInbox(
    account: TikTokAccountAnemic,
    publishId: string,
  ): Promise<TikTokDraftStatus> {
    return this.guarded(async () => {
      const token = await this.connection.accessToken(account);
      const request: TikTokPublishStatusRequest = { publish_id: publishId };
      let last: Nullable<TikTokPublishStatus> = null;
      let polls = 0;
      while (polls < TIKTOK_UPLOAD.POLL_ATTEMPTS) {
        if (polls > 0) {
          await this.sleep(TIKTOK_UPLOAD.POLL_INTERVAL_MS);
        }
        polls += 1;
        last = await this.api.post<TikTokPublishStatus>(
          TIKTOK_API_PATHS.PUBLISH_STATUS,
          [],
          request,
          token,
        );
        const status = draftStatusOf(last);
        if (status !== null) {
          return status;
        }
      }
      throw new PublishError(
        `${TIKTOK_INFRASTRUCTURE_MESSAGES.PROCESSING_TIMEOUT} ${polls} polls (${publishId}, ${last?.status}, ${last?.uploaded_bytes} bytes)`,
        true,
      );
    });
  }

  async postIdOf(
    account: TikTokAccountAnemic,
    publishId: string,
  ): Promise<Nullable<string>> {
    return this.guarded(async () => {
      const request: TikTokPublishStatusRequest = { publish_id: publishId };
      const status = await this.api.post<TikTokPublishStatus>(
        TIKTOK_API_PATHS.PUBLISH_STATUS,
        [],
        request,
        await this.connection.accessToken(account),
      );
      const [postId] = status.publicaly_available_post_id ?? [];
      return postId ?? null;
    });
  }

  /** 206 für jedes Stück vor dem letzten, 201 erst, wenn TikTok alle Bytes hat */
  private async sendChunk(
    uploadUrl: string,
    mediaUrl: string,
    mimeType: string,
    chunk: TikTokUploadChunk,
    size: number,
    isLast: boolean,
  ): Promise<void> {
    const body = await mediaRangeOf(
      this.fetcher,
      mediaUrl,
      chunk.first,
      chunk.last,
    );
    let response: Response;
    try {
      response = await this.fetcher(uploadUrl, {
        method: 'PUT',
        headers: {
          'Content-Type': mimeType,
          'Content-Length': `${chunk.last - chunk.first + 1}`,
          'Content-Range': `bytes ${chunk.first}-${chunk.last}/${size}`,
        },
        body,
        duplex: TIKTOK_UPLOAD.DUPLEX,
        signal: AbortSignal.timeout(HTTP_TIMEOUTS.TRANSFER_MS),
      } as RequestInit);
    } catch (error: unknown) {
      throw new PublishError(
        `${TIKTOK_INFRASTRUCTURE_MESSAGES.NETWORK}: ${errorMessage(error)}`,
        true,
      );
    }

    const expected = isLast
      ? HTTP_STATUSES.CREATED
      : HTTP_STATUSES.PARTIAL_CONTENT;
    if (response.status === expected) {
      return;
    }
    if (isLast && response.status === HTTP_STATUSES.PARTIAL_CONTENT) {
      throw new PublishError(
        `${TIKTOK_INFRASTRUCTURE_MESSAGES.UPLOAD_INCOMPLETE} (${chunk.last + 1}/${size} bytes sent)`,
        true,
      );
    }
    throw new PublishError(
      `${TIKTOK_INFRASTRUCTURE_MESSAGES.CHUNK_REJECTED} ${chunk.first}-${chunk.last} (${response.status})`,
      response.status >= HTTP_STATUSES.SERVER_ERROR,
    );
  }

  /** jeder Fehler wird zu PublishError mit passender Einordnung */
  private async guarded<T>(work: () => Promise<T>): Promise<T> {
    try {
      return await work();
    } catch (error: unknown) {
      throw tiktokPublishErrorOf(error);
    }
  }
}
