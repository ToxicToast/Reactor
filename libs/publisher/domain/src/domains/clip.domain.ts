import {
  BaseDomain,
  ConflictError,
  NotFoundError,
  Result,
  truncateText,
} from '@toxictoast/shared-kernel';
import type { Nullable } from '@toxictoast/shared-types';
import type { ClipAnemic, ClipTargetAnemic } from '../anemics/index.js';
import {
  CLIP_LIMITS,
  CLIP_MESSAGES,
  ClipStatuses,
  ClipTargetStatuses,
  ClipUploadStatuses,
} from '../constants/index.js';
import type { ClipTargetData } from '../data/index.js';
import { ClipEvents, type ClipEventPayload } from '../events/index.js';
import {
  clipStatusOf,
  isPurgeDue,
  isTargetDue,
  newClipTarget,
  postRemoteIdOf,
} from '../functions/index.js';
import type { Platform } from '../types/index.js';
import {
  ValidateClipFile,
  ValidateClipTargets,
  ValidateTwitchStreamId,
} from '../validations/index.js';

export class ClipDomain extends BaseDomain<ClipAnemic, ClipEventPayload> {
  /** solange noch nichts angefangen hat */
  get isEditable(): boolean {
    return (
      this.state.status === ClipStatuses.DRAFT ||
      this.state.status === ClipStatuses.QUEUED
    );
  }

  create(): void {
    this.raise(ClipEvents.CREATED);
  }

  confirmUpload(actualSize: number): Result<void> {
    if (this.isDeleted) {
      return Result.fail(new ConflictError(CLIP_MESSAGES.DELETED));
    }
    if (this.state.upload_status === ClipUploadStatuses.PURGED) {
      return Result.fail(new ConflictError(CLIP_MESSAGES.FILE_PURGED));
    }
    if (this.state.upload_status === ClipUploadStatuses.READY) {
      return Result.fail(
        new ConflictError(CLIP_MESSAGES.UPLOAD_ALREADY_CONFIRMED),
      );
    }
    const file = new ValidateClipFile(
      this.state.filename,
      this.state.mime_type,
      actualSize,
    ).validate();
    if (file.isFailure) {
      return Result.fail(file.error);
    }
    this.state.size = actualSize;
    this.state.upload_status = ClipUploadStatuses.READY;
    this.touch();
    this.raise(ClipEvents.UPLOAD_CONFIRMED);
    return Result.ok();
  }

  /** die Freigabe: erst danach kann der Clip veröffentlicht werden */
  release(): Result<void> {
    if (this.state.status !== ClipStatuses.DRAFT) {
      return Result.fail(new ConflictError(CLIP_MESSAGES.NOT_DRAFT));
    }
    if (this.state.upload_status !== ClipUploadStatuses.READY) {
      return Result.fail(new ConflictError(CLIP_MESSAGES.UPLOAD_PENDING));
    }
    this.state.status = ClipStatuses.QUEUED;
    this.touch();
    this.raise(ClipEvents.RELEASED);
    return Result.ok();
  }

  reschedule(publishAt: Date): Result<void> {
    const editable = this.requireEditable();
    if (editable.isFailure) {
      return editable;
    }
    this.state.publish_at = publishAt;
    this.touch();
    this.raise(ClipEvents.RESCHEDULED);
    return Result.ok();
  }

  updateTargets(targets: ReadonlyArray<ClipTargetData>): Result<void> {
    const editable = this.requireEditable();
    if (editable.isFailure) {
      return editable;
    }
    const fresh = targets.map(newClipTarget);
    const valid = new ValidateClipTargets(fresh).validate();
    if (valid.isFailure) {
      return valid;
    }
    this.state.targets = fresh;
    this.touch();
    this.raise(ClipEvents.UPDATED);
    return Result.ok();
  }

  cancel(): Result<void> {
    const editable = this.requireEditable();
    if (editable.isFailure) {
      return editable;
    }
    this.state.status = ClipStatuses.CANCELLED;
    this.touch();
    this.raise(ClipEvents.CANCELLED);
    return Result.ok();
  }

  /** in jedem Zustand erlaubt, auch nach dem Veröffentlichen; null entfernt die Zuordnung */
  assignStream(streamId: Nullable<string>): Result<void> {
    if (this.isDeleted) {
      return Result.fail(new ConflictError(CLIP_MESSAGES.DELETED));
    }
    const valid = new ValidateTwitchStreamId(streamId).validate();
    if (valid.isFailure) {
      return valid;
    }
    this.state.twitch_stream_id = streamId;
    this.touch();
    this.raise(ClipEvents.STREAM_ASSIGNED);
    return Result.ok();
  }

  /** ein Ziel zum Veröffentlichen abholen; der Versuch zählt ab hier */
  claim(platform: Platform, now: Date): Result<ClipTargetAnemic> {
    const target = this.targetOf(platform);
    if (target === null) {
      return Result.fail(
        new NotFoundError(CLIP_MESSAGES.TARGET_UNKNOWN, platform),
      );
    }
    if (!isTargetDue(this.state, target, now)) {
      return Result.fail(new ConflictError(CLIP_MESSAGES.TARGET_NOT_DUE));
    }
    const claimed = this.replaceTarget(platform, {
      status: ClipTargetStatuses.PUBLISHING,
      attempts: target.attempts + 1,
      next_attempt_at: null,
      lease_expires_at: new Date(now.getTime() + CLIP_LIMITS.LEASE_MS),
    });
    this.raise(ClipEvents.TARGET_CLAIMED);
    return Result.ok(claimed);
  }

  /** bei YouTube und Instagram ist die gemeldete ID schon der Post; TikTok kommt über linkPost */
  markPublished(platform: Platform, remoteId: string, now: Date): Result<void> {
    const publishing = this.requirePublishing(platform);
    if (publishing.isFailure) {
      return Result.fail(publishing.error);
    }
    this.replaceTarget(platform, {
      status: ClipTargetStatuses.PUBLISHED,
      remote_id: remoteId,
      post_remote_id: postRemoteIdOf(platform, remoteId),
      published_at: now,
      lease_expires_at: null,
      last_error: null,
    });
    this.raise(ClipEvents.TARGET_PUBLISHED);
    return Result.ok();
  }

  /** vorübergehende Fehler werden wiederholt, bis MAX_ATTEMPTS erreicht ist; alles andere ist endgültig */
  markFailed(
    platform: Platform,
    error: string,
    retryable: boolean,
    now: Date,
  ): Result<void> {
    const publishing = this.requirePublishing(platform);
    if (publishing.isFailure) {
      return Result.fail(publishing.error);
    }
    const target = publishing.value;
    const again = retryable && target.attempts < CLIP_LIMITS.MAX_ATTEMPTS;
    this.replaceTarget(platform, {
      status: again ? ClipTargetStatuses.PENDING : ClipTargetStatuses.FAILED,
      next_attempt_at: again
        ? new Date(now.getTime() + CLIP_LIMITS.RETRY_DELAY_MS)
        : null,
      lease_expires_at: null,
      last_error: truncateText(error, CLIP_LIMITS.ERROR_MAX),
    });
    this.raise(ClipEvents.TARGET_FAILED);
    return Result.ok();
  }

  /** ein gescheitertes Ziel von Hand neu anstoßen; die Versuche beginnen von vorn */
  retry(platform: Platform): Result<void> {
    const target = this.targetOf(platform);
    if (target === null) {
      return Result.fail(
        new NotFoundError(CLIP_MESSAGES.TARGET_UNKNOWN, platform),
      );
    }
    if (target.status !== ClipTargetStatuses.FAILED) {
      return Result.fail(new ConflictError(CLIP_MESSAGES.TARGET_NOT_FAILED));
    }
    this.replaceTarget(platform, {
      status: ClipTargetStatuses.PENDING,
      attempts: 0,
      next_attempt_at: null,
      last_error: null,
    });
    this.raise(ClipEvents.TARGET_RETRIED);
    return Result.ok();
  }

  /** die Post-ID nachtragen, wenn sie erst nach dem Veröffentlichen bekannt wird */
  linkPost(platform: Platform, postRemoteId: string): Result<void> {
    const target = this.targetOf(platform);
    if (target === null) {
      return Result.fail(
        new NotFoundError(CLIP_MESSAGES.TARGET_UNKNOWN, platform),
      );
    }
    if (
      target.status !== ClipTargetStatuses.PUBLISHED ||
      target.post_remote_id !== null
    ) {
      return Result.fail(new ConflictError(CLIP_MESSAGES.TARGET_NOT_LINKABLE));
    }
    this.replaceTarget(platform, { post_remote_id: postRemoteId });
    this.raise(ClipEvents.TARGET_LINKED);
    return Result.ok();
  }

  /** die Datei ist weg; der Clip bleibt als Verlauf stehen */
  purge(now: Date): Result<void> {
    if (!isPurgeDue(this.state, now)) {
      return Result.fail(new ConflictError(CLIP_MESSAGES.NOT_PURGEABLE));
    }
    this.state.upload_status = ClipUploadStatuses.PURGED;
    this.touch();
    this.raise(ClipEvents.FILE_PURGED);
    return Result.ok();
  }

  protected override toEventPayload(): ClipEventPayload {
    return {
      id: this.state.id,
      object_key: this.state.object_key,
      filename: this.state.filename,
      mime_type: this.state.mime_type,
      size: this.state.size,
      upload_status: this.state.upload_status,
      publish_at: this.state.publish_at,
      status: this.state.status,
      twitch_stream_id: this.state.twitch_stream_id,
      targets: this.state.targets.map((target) => {
        return {
          platform: target.platform,
          status: target.status,
          remote_id: target.remote_id,
          post_remote_id: target.post_remote_id,
          attempts: target.attempts,
          last_error: target.last_error,
          published_at: target.published_at,
        };
      }),
      created_at: this.state.created_at,
      updated_at: this.state.updated_at,
      deleted_at: this.state.deleted_at,
    };
  }

  private requireEditable(): Result<void> {
    if (this.isDeleted) {
      return Result.fail(new ConflictError(CLIP_MESSAGES.DELETED));
    }
    if (!this.isEditable) {
      return Result.fail(new ConflictError(CLIP_MESSAGES.NOT_EDITABLE));
    }
    return Result.ok();
  }

  private requirePublishing(platform: Platform): Result<ClipTargetAnemic> {
    const target = this.targetOf(platform);
    if (target === null) {
      return Result.fail(
        new NotFoundError(CLIP_MESSAGES.TARGET_UNKNOWN, platform),
      );
    }
    if (target.status !== ClipTargetStatuses.PUBLISHING) {
      return Result.fail(
        new ConflictError(CLIP_MESSAGES.TARGET_NOT_PUBLISHING),
      );
    }
    return Result.ok(target);
  }

  private targetOf(platform: Platform): Nullable<ClipTargetAnemic> {
    return (
      this.state.targets.find((target) => target.platform === platform) ?? null
    );
  }

  /** Ziele werden ersetzt, nie verändert; danach folgt der Clip-Status den Zielen */
  private replaceTarget(
    platform: Platform,
    patch: Partial<ClipTargetAnemic>,
  ): ClipTargetAnemic {
    let replaced: Nullable<ClipTargetAnemic> = null;
    this.state.targets = this.state.targets.map((target) => {
      if (target.platform !== platform) {
        return target;
      }
      replaced = { ...target, ...patch };
      return replaced;
    });
    this.state.status = clipStatusOf(this.state.targets);
    this.touch();
    return replaced as unknown as ClipTargetAnemic;
  }
}
