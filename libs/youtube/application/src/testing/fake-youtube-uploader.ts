import type { Nullable } from '@toxictoast/shared-types';
import { YouTubeUploadStates } from '../constants/index.js';
import type {
  YouTubeUploader,
  YouTubeUploadSession,
} from '../interfaces/index.js';

export class FakeYouTubeUploader implements YouTubeUploader {
  readonly sessions: Array<string> = [];
  readonly uploads: Array<{ session: string; offset: number }> = [];
  queried: YouTubeUploadSession = {
    state: YouTubeUploadStates.GONE,
    next_offset: 0,
    video_id: null,
  };
  failWith: Nullable<Error> = null;

  async createSession(): Promise<string> {
    const session = `https://upload.test/session-${this.sessions.length + 1}`;
    this.sessions.push(session);
    return session;
  }

  async querySession(): Promise<YouTubeUploadSession> {
    return this.queried;
  }

  async upload(
    _channel: unknown,
    sessionUrl: string,
    _mediaUrl: string,
    offset: number,
  ): Promise<string> {
    if (this.failWith) {
      throw this.failWith;
    }
    this.uploads.push({ session: sessionUrl, offset });
    return 'video-1';
  }
}
