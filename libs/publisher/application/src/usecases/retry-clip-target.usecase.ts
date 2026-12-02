import type {
  AggregateEditor,
  DomainPersistence,
  UseCase,
} from '@toxictoast/shared-application';
import type { Result } from '@toxictoast/shared-kernel';
import type {
  ClipAnemic,
  ClipDomain,
  ClipFactory,
  ClipRepository,
} from '@toxictoast/publisher-domain';
import type { ClipTargetInput } from '../data/index.js';
import { createClipEditor } from '../functions/index.js';

export class RetryClipTargetUseCase implements UseCase<
  ClipTargetInput,
  ClipAnemic
> {
  private readonly editor: AggregateEditor<ClipAnemic, ClipDomain>;

  constructor(
    factory: ClipFactory,
    repository: ClipRepository,
    persistence: DomainPersistence,
  ) {
    this.editor = createClipEditor(factory, repository, persistence);
  }

  execute(input: ClipTargetInput): Promise<Result<ClipAnemic>> {
    return this.editor.change(input.id, (clip) => clip.retry(input.platform));
  }
}
