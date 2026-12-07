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
} from '@toxictoast/publisher-domain';
import type { FailClipTargetInput } from '../data/index.js';
import { createClipEditor } from '../functions/index.js';

export class FailClipTargetUseCase implements UseCase<
  FailClipTargetInput,
  ClipAnemic
> {
  private readonly editor: AggregateEditor<ClipAnemic, ClipDomain>;

  constructor(
    factory: ClipFactory,
    repository: ClipRepository,
    persistence: DomainPersistence,
    private readonly ctx: DomainContext,
  ) {
    this.editor = createClipEditor(factory, repository, persistence);
  }

  execute(input: FailClipTargetInput): Promise<Result<ClipAnemic>> {
    return this.editor.change(input.id, (clip) => {
      return clip.markFailed(
        input.platform,
        input.error,
        input.retryable,
        this.ctx.date.now(),
      );
    });
  }
}
