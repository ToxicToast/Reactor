import type { TikTokVideo, TikTokVideoSource } from '../interfaces/index.js';

export class FakeTikTokVideoSource implements TikTokVideoSource {
  readonly posts: Array<TikTokVideo> = [];
  readonly requested: Array<ReadonlyArray<string>> = [];

  async listVideos(): Promise<Array<TikTokVideo>> {
    return [...this.posts];
  }

  async videos(
    _account: unknown,
    ids: ReadonlyArray<string>,
  ): Promise<Array<TikTokVideo>> {
    this.requested.push(ids);
    return this.posts.filter((video) => ids.includes(video.video_id));
  }
}
