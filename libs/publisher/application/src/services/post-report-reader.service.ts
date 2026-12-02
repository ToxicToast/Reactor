import {
  refKeyOf,
  windowsOf,
  type Post,
  type PostCheck,
  type PostCheckRepository,
  type PostSnapshot,
  type PostSnapshotRepository,
} from '@toxictoast/publisher-domain';
import type { PostReport } from '../data/index.js';

/** Snapshots und Abfragen für viele Beiträge in je einer Abfrage, dann Fenster je Beitrag */
export class PostReportReader {
  constructor(
    private readonly snapshots: PostSnapshotRepository,
    private readonly checks: PostCheckRepository,
  ) {}

  async reportsOf(posts: ReadonlyArray<Post>): Promise<Array<PostReport>> {
    const history = new Map<string, Array<PostSnapshot>>();
    for (const snapshot of await this.snapshots.history(posts)) {
      const key = refKeyOf(snapshot.post);
      const entries = history.get(key) ?? [];
      entries.push(snapshot);
      history.set(key, entries);
    }

    const checks = new Map<string, PostCheck>();
    for (const check of await this.checks.findMany(posts)) {
      checks.set(refKeyOf(check.post), check);
    }

    return posts.map((post) => {
      const key = refKeyOf(post);
      const check = checks.get(key) ?? null;
      return {
        post,
        windows: windowsOf(post, history.get(key) ?? [], check),
        check,
      };
    });
  }
}
