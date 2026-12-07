import type {
  ClipAnemic,
  ClipId,
  ClipTargetData,
  Platform,
  YouTubePrivacy,
} from '@toxictoast/publisher-domain';
import type { Nullable } from '@toxictoast/shared-types';

export interface ClipIdInput {
  readonly id: ClipId;
}

export interface RescheduleClipInput extends ClipIdInput {
  readonly publish_at: Date;
}

export interface UpdateClipTargetsInput extends ClipIdInput {
  readonly targets: ReadonlyArray<ClipTargetData>;
}

export interface ClipTargetInput extends ClipIdInput {
  readonly platform: Platform;
}

export interface ListClipsInput {
  readonly limit: number;
  readonly offset: number;
}

export interface RequestClipUploadOutput {
  readonly clip: ClipAnemic;
  readonly upload_url: string;
  readonly expires_in: number;
}

export interface ClaimDueTargetsInput {
  /** höchstens so viele Clips je Lauf */
  readonly limit: number;
}

/** alles, was eine Integration zum Veröffentlichen eines Ziels braucht */
export interface ClaimedTarget {
  readonly clip_id: ClipId;
  readonly platform: Platform;
  /** beginnt bei 1; mit clip_id und platform erkennt die Integration einen Neustart */
  readonly attempt: number;
  readonly title: Nullable<string>;
  readonly caption: Nullable<string>;
  readonly privacy: Nullable<YouTubePrivacy>;
  readonly filename: string;
  readonly mime_type: string;
  readonly size: number;
  /** vorsigniert, gültig so lange wie die Lease */
  readonly media_url: string;
}

export interface CompleteClipTargetInput extends ClipTargetInput {
  readonly remote_id: string;
}

export interface FailClipTargetInput extends ClipTargetInput {
  readonly error: string;
  /** false: Token weg, Datei abgelehnt; ein neuer Versuch ändert nichts */
  readonly retryable: boolean;
}

export interface PurgeClipFilesInput {
  /** höchstens so viele Clips je Lauf */
  readonly limit: number;
}

export interface PurgeClipFilesOutput {
  readonly purged: number;
}

export interface ListUnlinkedTargetsInput {
  readonly platform: Platform;
  /** höchstens so viele Clips je Lauf */
  readonly limit: number;
}

export interface UnlinkedTarget {
  readonly clip_id: ClipId;
  readonly platform: Platform;
  /** bei TikTok die publish_id */
  readonly remote_id: string;
}

export interface LinkClipTargetInput extends ClipTargetInput {
  readonly post_remote_id: string;
}

export interface AssignClipStreamInput extends ClipIdInput {
  /** null entfernt die Zuordnung */
  readonly twitch_stream_id: Nullable<string>;
}
