import type {
  InstagramMedia,
  InstagramMediaSource,
} from '../interfaces/index.js';

export class FakeInstagramMediaSource implements InstagramMediaSource {
  readonly posts: Array<InstagramMedia> = [];
  readonly requested: Array<ReadonlyArray<string>> = [];

  async listMediaIds(): Promise<Array<string>> {
    return this.posts.map((media) => media.media_id);
  }

  async media(
    _account: unknown,
    ids: ReadonlyArray<string>,
  ): Promise<Array<InstagramMedia>> {
    this.requested.push(ids);
    return this.posts.filter((media) => ids.includes(media.media_id));
  }
}
