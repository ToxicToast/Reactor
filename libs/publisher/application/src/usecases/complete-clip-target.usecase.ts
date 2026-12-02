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
import type { CompleteClipTargetInput } from '../data/index.js';
import { createClipEditor } from '../functions/index.js';

export class CompleteClipTargetUseCase implements UseCase<
  CompleteClipTargetInput,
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

  execute(input: CompleteClipTargetInput): Promise<Result<ClipAnemic>> {
    return this.editor.change(input.id, (clip) => {
      return clip.markPublished(
        input.platform,
        input.remote_id,
        this.ctx.date.now(),
      );
    });
  }
}
