import type { Nullable } from '@toxictoast/shared-types';
import { TikTokDraftStates } from '../constants/index.js';
import type {
  TikTokDraftStatus,
  TikTokDraftUploader,
} from '../interfaces/index.js';

export class FakeTikTokDraftUploader implements TikTokDraftUploader {
  readonly uploads: Array<{
    media_url: string;
    mime_type: string;
    size: number;
  }> = [];
  readonly waited: Array<string> = [];
  /** publish_id → Video-ID, sobald gepostet */
  readonly posted = new Map<string, string>();
  status: TikTokDraftStatus = {
    state: TikTokDraftStates.DELIVERED,
    detail: null,
    retryable: false,
  };
  failWith: Nullable<Error> = null;

  async upload(
    _account: unknown,
    mediaUrl: string,
    mimeType: string,
    size: number,
  ): Promise<string> {
    if (this.failWith) {
      throw this.failWith;
    }
    this.uploads.push({ media_url: mediaUrl, mime_type: mimeType, size });
    return `v_inbox_file~v2.${this.uploads.length}`;
  }

  async waitForInbox(
    _account: unknown,
    publishId: string,
  ): Promise<TikTokDraftStatus> {
    this.waited.push(publishId);
    return this.status;
  }

  async postIdOf(
    _account: unknown,
    publishId: string,
  ): Promise<Nullable<string>> {
    return this.posted.get(publishId) ?? null;
  }
}
