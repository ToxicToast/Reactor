import type {
  Account,
  AccountSnapshot,
  Post,
  PostCheck,
  PostFilter,
  PostReportSort,
  PostSnapshot,
  PostWindows,
} from '@toxictoast/publisher-domain';
import type { Nullable } from '@toxictoast/shared-types';

export interface ReportAccount {
  readonly account: Account;
  readonly latest: Nullable<AccountSnapshot>;
}

export interface AccountTimeline {
  readonly account: Account;
  /** älteste zuerst; ein Stand entsteht nur bei Änderung */
  readonly snapshots: Array<AccountSnapshot>;
}

export interface PostReport {
  readonly post: Post;
  readonly windows: PostWindows;
  /** null: nie abgefragt */
  readonly check: Nullable<PostCheck>;
}

export interface PostReportDetail extends PostReport {
  /** älteste zuerst */
  readonly snapshots: Array<PostSnapshot>;
}

export interface ListPostReportsInput {
  readonly filter: PostFilter;
  /** null: neueste zuerst */
  readonly sort: Nullable<PostReportSort>;
  readonly limit: number;
  readonly offset: number;
}

export interface PostReportPage {
  /** Treffer vor dem Blättern */
  readonly total: number;
  readonly items: Array<PostReport>;
}

export interface GetPostPatternsInput {
  readonly filter: PostFilter;
  /** welches Fenster und welche Kennzahl ausgewertet wird */
  readonly measure: PostReportSort;
}
