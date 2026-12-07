import type { UseCase } from '@toxictoast/shared-application';
import { Result, type DomainContext } from '@toxictoast/shared-kernel';
import {
  CLIP_POST_LINKS,
  isLinkPending,
  type ClipRepository,
} from '@toxictoast/publisher-domain';
import type {
  ListUnlinkedTargetsInput,
  UnlinkedTarget,
} from '../data/index.js';

export class ListUnlinkedTargetsUseCase implements UseCase<
  ListUnlinkedTargetsInput,
  Array<UnlinkedTarget>
> {
  constructor(
    private readonly clips: ClipRepository,
    private readonly ctx: DomainContext,
  ) {}

  async execute(
    input: ListUnlinkedTargetsInput,
  ): Promise<Result<Array<UnlinkedTarget>>> {
    const since = new Date(
      this.ctx.date.now().getTime() - CLIP_POST_LINKS.WINDOW_MS,
    );
    const found = await this.clips.findUnlinked(
      input.platform,
      since,
      input.limit,
    );

    const targets: Array<UnlinkedTarget> = [];
    for (const clip of found) {
      for (const target of clip.targets) {
        if (
          target.platform === input.platform &&
          target.remote_id !== null &&
          isLinkPending(target, since)
        ) {
          targets.push({
            clip_id: clip.id,
            platform: target.platform,
            remote_id: target.remote_id,
          });
        }
      }
    }
    return Result.ok(targets);
  }
}
