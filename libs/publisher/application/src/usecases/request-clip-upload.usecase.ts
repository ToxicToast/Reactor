import type {
  DomainPersistence,
  FileStorage,
  UseCase,
} from '@toxictoast/shared-application';
import { Result } from '@toxictoast/shared-kernel';
import type {
  ClipData,
  ClipFactory,
  ClipRepository,
} from '@toxictoast/publisher-domain';
import { CLIP_STORAGE } from '../constants/index.js';
import type { RequestClipUploadOutput } from '../data/index.js';

/** legt den Clip als Entwurf an; hochgeladen wird direkt in den Speicher */
export class RequestClipUploadUseCase implements UseCase<
  ClipData,
  RequestClipUploadOutput
> {
  constructor(
    private readonly factory: ClipFactory,
    private readonly repository: ClipRepository,
    private readonly storage: FileStorage,
    private readonly persistence: DomainPersistence,
  ) {}

  async execute(data: ClipData): Promise<Result<RequestClipUploadOutput>> {
    const created = this.factory.createDomain(data);
    if (created.isFailure) {
      return Result.fail(created.error);
    }
    const saved = await this.persistence.persist(
      created.value,
      this.repository,
    );
    if (saved.isFailure) {
      return Result.fail(saved.error);
    }
    const uploadUrl = await this.storage.createUploadUrl(
      saved.value.object_key,
      saved.value.mime_type,
      CLIP_STORAGE.UPLOAD_URL_TTL_S,
    );
    return Result.ok({
      clip: saved.value,
      upload_url: uploadUrl,
      expires_in: CLIP_STORAGE.UPLOAD_URL_TTL_S,
    });
  }
}
