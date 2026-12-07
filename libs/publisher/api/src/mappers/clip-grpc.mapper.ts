import type {
  ClaimedClipTarget,
  ScheduledClip,
  ScheduledClipTarget,
} from '@toxictoast/contracts-grpc';
import type { ClaimedTarget } from '@toxictoast/publisher-application';
import type {
  ClipAnemic,
  ClipTargetAnemic,
} from '@toxictoast/publisher-domain';
import { toIso } from '@toxictoast/shared-grpc';

/** object_key bleibt intern; nach außen gehen nur vorsignierte URLs */
export class ClipGrpcMapper {
  clip(clip: ClipAnemic): ScheduledClip {
    return {
      id: clip.id,
      filename: clip.filename,
      mime_type: clip.mime_type,
      size: clip.size,
      upload_status: clip.upload_status,
      publish_at: clip.publish_at.toISOString(),
      status: clip.status,
      targets: clip.targets.map((target) => this.target(target)),
      created_at: clip.created_at.toISOString(),
      updated_at: toIso(clip.updated_at),
      twitch_stream_id: clip.twitch_stream_id ?? undefined,
    };
  }

  claimed(target: ClaimedTarget): ClaimedClipTarget {
    return {
      clip_id: target.clip_id,
      platform: target.platform,
      attempt: target.attempt,
      title: target.title ?? undefined,
      caption: target.caption ?? undefined,
      privacy: target.privacy ?? undefined,
      filename: target.filename,
      mime_type: target.mime_type,
      size: target.size,
      media_url: target.media_url,
    };
  }

  private target(target: ClipTargetAnemic): ScheduledClipTarget {
    return {
      platform: target.platform,
      status: target.status,
      title: target.title ?? undefined,
      caption: target.caption ?? undefined,
      privacy: target.privacy ?? undefined,
      remote_id: target.remote_id ?? undefined,
      attempts: target.attempts,
      next_attempt_at: toIso(target.next_attempt_at),
      lease_expires_at: toIso(target.lease_expires_at),
      last_error: target.last_error ?? undefined,
      published_at: toIso(target.published_at),
      post_remote_id: target.post_remote_id ?? undefined,
    };
  }
}
