import type { Anemic } from '@toxictoast/shared-kernel';
import type { ClipId, ClipStatus, ClipUploadStatus } from '../types/index.js';
import type { ClipTargetAnemic } from './clip-target.anemic.js';

export interface ClipAnemic extends Anemic<ClipId> {
  readonly object_key: string;
  readonly filename: string;
  readonly mime_type: string;
  /** angekündigt beim Anlegen, nach dem Upload die tatsächliche Größe */
  readonly size: number;
  readonly upload_status: ClipUploadStatus;
  /** frühestens dann wird veröffentlicht */
  readonly publish_at: Date;
  /** draft und cancelled gesetzt, alles danach aus den Zielen abgeleitet */
  readonly status: ClipStatus;
  readonly targets: ReadonlyArray<ClipTargetAnemic>;
}
