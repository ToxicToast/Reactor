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
import type { RescheduleClipInput } from '../data/index.js';
import { createClipEditor } from '../functions/index.js';

export class RescheduleClipUseCase implements UseCase<
  RescheduleClipInput,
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

  execute(input: RescheduleClipInput): Promise<Result<ClipAnemic>> {
    return this.editor.change(input.id, (clip) => {
      return clip.reschedule(input.publish_at);
    });
  }
}
