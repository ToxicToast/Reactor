import type {
  ClipAnemic,
  ClipId,
  ClipTargetAnemic,
} from '@toxictoast/publisher-domain';
import type { ClipRow, ClipTargetRow } from '../interfaces/index.js';

/** ein Clip ist eine Zeile plus seine Ziele; deshalb nicht der Mapper aus shared-persistence */
export class ClipMapper {
  toAnemic(row: ClipRow, targets: ReadonlyArray<ClipTargetRow>): ClipAnemic {
    return {
      id: row.id as ClipId,
      object_key: row.object_key,
      filename: row.filename,
      mime_type: row.mime_type,
      size: row.size,
      upload_status: row.upload_status,
      publish_at: row.publish_at,
      status: row.status,
      twitch_stream_id: row.twitch_stream_id,
      targets: targets.map((target) => this.toTarget(target)),
      created_at: row.created_at,
      updated_at: row.updated_at,
      deleted_at: row.deleted_at,
    };
  }

  toRow(anemic: ClipAnemic): ClipRow {
    return {
      id: anemic.id,
      object_key: anemic.object_key,
      filename: anemic.filename,
      mime_type: anemic.mime_type,
      size: anemic.size,
      upload_status: anemic.upload_status,
      publish_at: anemic.publish_at,
      status: anemic.status,
      twitch_stream_id: anemic.twitch_stream_id,
      created_at: anemic.created_at,
      updated_at: anemic.updated_at,
      deleted_at: anemic.deleted_at,
    };
  }

  toTargetRows(anemic: ClipAnemic): Array<ClipTargetRow> {
    return anemic.targets.map((target) => {
      return {
        clip_id: anemic.id,
        platform: target.platform,
        status: target.status,
        title: target.title,
        caption: target.caption,
        privacy: target.privacy,
        remote_id: target.remote_id,
        post_remote_id: target.post_remote_id,
        attempts: target.attempts,
        next_attempt_at: target.next_attempt_at,
        lease_expires_at: target.lease_expires_at,
        last_error: target.last_error,
        published_at: target.published_at,
      };
    });
  }

  private toTarget(row: ClipTargetRow): ClipTargetAnemic {
    return {
      platform: row.platform,
      status: row.status,
      title: row.title,
      caption: row.caption,
      privacy: row.privacy,
      remote_id: row.remote_id,
      post_remote_id: row.post_remote_id,
      attempts: row.attempts,
      next_attempt_at: row.next_attempt_at,
      lease_expires_at: row.lease_expires_at,
      last_error: row.last_error,
      published_at: row.published_at,
    };
  }
}
