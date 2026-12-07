import {
  Result,
  type DomainContext,
  type Factory,
} from '@toxictoast/shared-kernel';
import type { ClipAnemic } from '../anemics/index.js';
import { ClipStatuses, ClipUploadStatuses } from '../constants/index.js';
import type { ClipData } from '../data/index.js';
import { ClipDomain } from '../domains/index.js';
import { newClipTarget } from '../functions/index.js';
import type { ClipId } from '../types/index.js';
import {
  ValidateClipFile,
  ValidateClipTargets,
  ValidateTwitchStreamId,
} from '../validations/index.js';

/** neue Clips sind Entwürfe mit ausstehendem Upload */
export class ClipFactory implements Factory<ClipAnemic, ClipDomain, ClipData> {
  constructor(private readonly ctx: DomainContext) {}

  reconstitute(anemic: ClipAnemic): ClipDomain {
    return new ClipDomain(
      { ...anemic, targets: [...anemic.targets] },
      this.ctx,
    );
  }

  constitute(domain: ClipDomain): ClipAnemic {
    return domain.toAnemic();
  }

  createDomain(data: ClipData): Result<ClipDomain> {
    const filename = data.filename.trim();
    const targets = data.targets.map(newClipTarget);
    const twitchStreamId = data.twitch_stream_id ?? null;
    const validations = [
      new ValidateClipFile(filename, data.mime_type, data.size),
      new ValidateClipTargets(targets),
      new ValidateTwitchStreamId(twitchStreamId),
    ];
    for (const validation of validations) {
      const result = validation.validate();
      if (result.isFailure) {
        return Result.fail(result.error);
      }
    }

    const id = this.ctx.id.generate<'Clip'>();
    const domain = new ClipDomain(
      {
        id,
        object_key: this.objectKeyOf(id, filename),
        filename,
        mime_type: data.mime_type,
        size: data.size,
        upload_status: ClipUploadStatuses.PENDING,
        publish_at: data.publish_at,
        status: ClipStatuses.DRAFT,
        twitch_stream_id: twitchStreamId,
        targets,
        created_at: this.ctx.date.now(),
        updated_at: null,
        deleted_at: null,
      },
      this.ctx,
    );
    domain.create();
    return Result.ok(domain);
  }

  private objectKeyOf(id: ClipId, filename: string): string {
    const extension = filename.includes('.')
      ? filename.split('.').pop()?.toLowerCase()
      : undefined;
    return extension ? `clips/${id}.${extension}` : `clips/${id}`;
  }
}
