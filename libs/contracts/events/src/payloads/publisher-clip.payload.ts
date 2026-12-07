import type { Nullable } from '@toxictoast/shared-types';

export interface PublisherClipTargetPayloadV1 {
  readonly platform: string;
  readonly status: string;
  readonly remote_id: Nullable<string>;
  /** ID des Posts aus dem Sync; bei TikTok erst nach dem Posten in der App */
  readonly post_remote_id: Nullable<string>;
  readonly attempts: number;
  readonly last_error: Nullable<string>;
  readonly published_at: Nullable<string>;
}

export interface PublisherClipPayloadV1 {
  readonly id: string;
  readonly object_key: string;
  readonly filename: string;
  readonly mime_type: string;
  readonly size: number;
  readonly upload_status: string;
  readonly publish_at: string;
  readonly status: string;
  /** Twitch-eigene ID des Streams, aus dem der Clip stammt */
  readonly twitch_stream_id: Nullable<string>;
  readonly targets: ReadonlyArray<PublisherClipTargetPayloadV1>;
  readonly created_at: string;
  readonly updated_at: Nullable<string>;
  readonly deleted_at: Nullable<string>;
}
