import type {
  ClipAnemic,
  ClipTargetStatus,
  Platform,
} from '@toxictoast/publisher-domain';
import type { Nullable } from '@toxictoast/shared-types';
import type { PostReport } from './report.data.js';

export interface ClipTargetReport {
  readonly platform: Platform;
  readonly status: ClipTargetStatus;
  readonly post_remote_id: Nullable<string>;
  /** null: kein Post verknüpft oder noch nicht gesynct */
  readonly report: Nullable<PostReport>;
}

export interface ClipReport {
  readonly clip: ClipAnemic;
  readonly targets: Array<ClipTargetReport>;
}
