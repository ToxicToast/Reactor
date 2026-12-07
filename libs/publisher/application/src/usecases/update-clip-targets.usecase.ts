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
import type { UpdateClipTargetsInput } from '../data/index.js';
import { createClipEditor } from '../functions/index.js';

export class UpdateClipTargetsUseCase implements UseCase<
  UpdateClipTargetsInput,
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

  execute(input: UpdateClipTargetsInput): Promise<Result<ClipAnemic>> {
    return this.editor.change(input.id, (clip) => {
      return clip.updateTargets(input.targets);
    });
  }
}
