import type {
  AggregateEditor,
  DomainPersistence,
  FileStorage,
  UseCase,
} from '@toxictoast/shared-application';
import {
  ConflictError,
  Result,
  ValidationError,
} from '@toxictoast/shared-kernel';
import type {
  ClipAnemic,
  ClipDomain,
  ClipFactory,
  ClipRepository,
} from '@toxictoast/publisher-domain';
import { PUBLISHING_MESSAGES } from '../constants/index.js';
import type { ClipIdInput } from '../data/index.js';
import { createClipEditor } from '../functions/index.js';

/** Größe und Typ aus dem Speicher, nicht aus der Ankündigung */
export class ConfirmClipUploadUseCase implements UseCase<
  ClipIdInput,
  ClipAnemic
> {
  private readonly editor: AggregateEditor<ClipAnemic, ClipDomain>;

  constructor(
    factory: ClipFactory,
    repository: ClipRepository,
    private readonly storage: FileStorage,
    persistence: DomainPersistence,
  ) {
    this.editor = createClipEditor(factory, repository, persistence);
  }

  execute(input: ClipIdInput): Promise<Result<ClipAnemic>> {
    return this.editor.change(input.id, async (clip, anemic) => {
      const file = await this.storage.stat(anemic.object_key);
      if (!file) {
        return Result.fail(
          new ConflictError(PUBLISHING_MESSAGES.UPLOAD_MISSING),
        );
      }
      if (file.mime_type !== anemic.mime_type) {
        return Result.fail(
          new ValidationError(PUBLISHING_MESSAGES.UPLOAD_TYPE),
        );
      }
      return clip.confirmUpload(file.size);
    });
  }
}
