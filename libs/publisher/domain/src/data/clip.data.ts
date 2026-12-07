import type { Nullable } from '@toxictoast/shared-types';
import type { ClipAnemic, ClipTargetAnemic } from '../anemics/index.js';

export type ClipTargetData = Pick<
  ClipTargetAnemic,
  'platform' | 'title' | 'caption' | 'privacy'
>;

export interface ClipData extends Pick<
  ClipAnemic,
  'filename' | 'mime_type' | 'size' | 'publish_at'
> {
  readonly targets: ReadonlyArray<ClipTargetData>;
  /** fehlt oder null: keinem Stream zugeordnet */
  readonly twitch_stream_id?: Nullable<string>;
}
