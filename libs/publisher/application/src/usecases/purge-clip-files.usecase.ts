import type {
  DomainPersistence,
  FileStorage,
  UseCase,
} from '@toxictoast/shared-application';
import { Result, type DomainContext } from '@toxictoast/shared-kernel';
import type { ClipFactory, ClipRepository } from '@toxictoast/publisher-domain';
import type {
  PurgeClipFilesInput,
  PurgeClipFilesOutput,
} from '../data/index.js';

/**
 * Erst die Datei, dann der Clip: scheitert das Speichern, löscht der nächste
 * Lauf noch einmal. delete ist in S3 idempotent.
 */
export class PurgeClipFilesUseCase implements UseCase<
  PurgeClipFilesInput,
  PurgeClipFilesOutput
> {
  constructor(
    private readonly factory: ClipFactory,
    private readonly repository: ClipRepository,
    private readonly storage: FileStorage,
    private readonly persistence: DomainPersistence,
    private readonly ctx: DomainContext,
  ) {}

  async execute(
    input: PurgeClipFilesInput,
  ): Promise<Result<PurgeClipFilesOutput>> {
    const now = this.ctx.date.now();
    let purged = 0;

    for (const anemic of await this.repository.findPurgeable(
      now,
      input.limit,
    )) {
      const clip = this.factory.reconstitute(anemic);
      if (clip.purge(now).isFailure) {
        continue;
      }
      await this.storage.delete(anemic.object_key);
      const saved = await this.persistence.persist(clip, this.repository);
      if (saved.isFailure) {
        return Result.fail(saved.error);
      }
      purged += 1;
    }
    return Result.ok({ purged });
  }
}
