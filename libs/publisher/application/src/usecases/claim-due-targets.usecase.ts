import type {
  DomainPersistence,
  FileStorage,
  UseCase,
} from '@toxictoast/shared-application';
import { Result, type DomainContext } from '@toxictoast/shared-kernel';
import {
  isTargetDue,
  type ClipFactory,
  type ClipRepository,
} from '@toxictoast/publisher-domain';
import { CLIP_STORAGE } from '../constants/index.js';
import type { ClaimDueTargetsInput, ClaimedTarget } from '../data/index.js';

/**
 * Reserviert jedes fällige Ziel mit einer Lease und gibt zurück, was die
 * Integrationen brauchen. Je Clip wird einmal gespeichert; die Lease gilt
 * erst, wenn sie in der Datenbank steht.
 */
export class ClaimDueTargetsUseCase implements UseCase<
  ClaimDueTargetsInput,
  Array<ClaimedTarget>
> {
  constructor(
    private readonly factory: ClipFactory,
    private readonly repository: ClipRepository,
    private readonly storage: FileStorage,
    private readonly persistence: DomainPersistence,
    private readonly ctx: DomainContext,
  ) {}

  async execute(
    input: ClaimDueTargetsInput,
  ): Promise<Result<Array<ClaimedTarget>>> {
    const now = this.ctx.date.now();
    const claimed: Array<ClaimedTarget> = [];

    for (const anemic of await this.repository.findDue(now, input.limit)) {
      const clip = this.factory.reconstitute(anemic);
      const due = anemic.targets.filter((target) => {
        return isTargetDue(anemic, target, now);
      });
      const targets = [];
      for (const target of due) {
        const result = clip.claim(target.platform, now);
        if (result.isSuccess) {
          targets.push(result.value);
        }
      }
      if (targets.length === 0) {
        continue;
      }

      const saved = await this.persistence.persist(clip, this.repository);
      if (saved.isFailure) {
        return Result.fail(saved.error);
      }
      const mediaUrl = await this.storage.createDownloadUrl(
        saved.value.object_key,
        CLIP_STORAGE.DOWNLOAD_URL_TTL_S,
      );
      for (const target of targets) {
        claimed.push({
          clip_id: saved.value.id,
          platform: target.platform,
          attempt: target.attempts,
          title: target.title,
          caption: target.caption,
          privacy: target.privacy,
          filename: saved.value.filename,
          mime_type: saved.value.mime_type,
          size: saved.value.size,
          media_url: mediaUrl,
        });
      }
    }
    return Result.ok(claimed);
  }
}
