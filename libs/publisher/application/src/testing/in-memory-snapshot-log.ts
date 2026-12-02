import type { Nullable } from '@toxictoast/shared-types';
import type { PostRef } from '@toxictoast/publisher-domain';
import { refKey } from './ref-key.function.js';

/** gemeinsame Ablage für Post- und Konto-Stände */
export class InMemorySnapshotLog<
  TSnapshot extends { readonly observed_at: Date },
> {
  readonly items: Array<TSnapshot> = [];

  constructor(private readonly refOf: (snapshot: TSnapshot) => PostRef) {}

  protected latestFor(ref: PostRef): Nullable<TSnapshot> {
    return this.historyFor([ref]).at(-1) ?? null;
  }

  /** älteste zuerst */
  protected historyFor(refs: ReadonlyArray<PostRef>): Array<TSnapshot> {
    const keys = new Set(refs.map(refKey));
    return this.items
      .filter((snapshot) => keys.has(refKey(this.refOf(snapshot))))
      .sort((a, b) => a.observed_at.getTime() - b.observed_at.getTime());
  }

  protected append(snapshot: TSnapshot): void {
    this.items.push(snapshot);
  }
}
