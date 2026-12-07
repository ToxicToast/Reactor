import type { Nullable } from '@toxictoast/shared-types';
import {
  PostOrigins,
  type Post,
  type PostFilter,
  type PostRef,
  type PostRepository,
} from '@toxictoast/publisher-domain';
import { refKey } from './ref-key.function.js';

export class InMemoryPostRepository implements PostRepository {
  readonly items = new Map<string, Post>();

  async save(post: Post): Promise<void> {
    const existing = this.items.get(refKey(post));
    this.items.set(refKey(post), {
      ...post,
      origin: existing?.origin ?? post.origin,
    });
  }

  async find(ref: PostRef): Promise<Nullable<Post>> {
    return this.items.get(refKey(ref)) ?? null;
  }

  async list(
    filter: PostFilter,
    limit: number,
    offset = 0,
  ): Promise<Array<Post>> {
    return (await this.matching(filter)).slice(offset, offset + limit);
  }

  async matching(filter: PostFilter): Promise<Array<Post>> {
    return [...this.items.values()]
      .filter((post) => {
        return this.matches(post, filter);
      })
      .sort((a, b) => b.published_at.getTime() - a.published_at.getTime());
  }

  async markPublished(ref: PostRef): Promise<void> {
    const existing = this.items.get(refKey(ref));
    if (existing) {
      this.items.set(refKey(ref), {
        ...existing,
        origin: PostOrigins.PUBLISHED,
      });
    }
  }

  /** nur für Tests; das echte Repository kennt keinen Rückgabewert dafür */
  all(): Array<Post> {
    return [...this.items.values()];
  }

  private matches(post: Post, filter: PostFilter): boolean {
    const published = post.published_at.getTime();
    return (
      (filter.platform === null || post.platform === filter.platform) &&
      (filter.account_remote_id === null ||
        post.account_remote_id === filter.account_remote_id) &&
      (filter.published_from === null ||
        published >= filter.published_from.getTime()) &&
      (filter.published_to === null ||
        published < filter.published_to.getTime())
    );
  }
}
