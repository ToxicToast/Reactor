import type {
  AggregateEditor,
  DomainPersistence,
  UseCase,
} from '@toxictoast/shared-application';
import type { DomainContext, Result } from '@toxictoast/shared-kernel';
import type {
  ClipAnemic,
  ClipDomain,
  ClipFactory,
  ClipRepository,
  PostRepository,
} from '@toxictoast/publisher-domain';
import type { CompleteClipTargetInput } from '../data/index.js';
import { createClipEditor } from '../functions/index.js';

/** gibt es den Post aus dem Sync schon, wird er als vom Publisher veröffentlicht markiert */
export class CompleteClipTargetUseCase implements UseCase<
  CompleteClipTargetInput,
  ClipAnemic
> {
  private readonly editor: AggregateEditor<ClipAnemic, ClipDomain>;

  constructor(
    factory: ClipFactory,
    repository: ClipRepository,
    persistence: DomainPersistence,
    private readonly posts: PostRepository,
    private readonly ctx: DomainContext,
  ) {
    this.editor = createClipEditor(factory, repository, persistence);
  }

  async execute(input: CompleteClipTargetInput): Promise<Result<ClipAnemic>> {
    const result = await this.editor.change(input.id, (clip) => {
      return clip.markPublished(
        input.platform,
        input.remote_id,
        this.ctx.date.now(),
      );
    });
    if (result.isFailure) {
      return result;
    }
    const target = result.value.targets.find((entry) => {
      return entry.platform === input.platform;
    });
    if (target?.post_remote_id) {
      await this.posts.markPublished({
        platform: target.platform,
        remote_id: target.post_remote_id,
      });
    }
    return result;
  }
}
