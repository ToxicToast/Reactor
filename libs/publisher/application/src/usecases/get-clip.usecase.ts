import type { UseCase } from '@toxictoast/shared-application';
import { NotFoundError, Result } from '@toxictoast/shared-kernel';
import type { ClipAnemic, ClipRepository } from '@toxictoast/publisher-domain';
import { PUBLISHING_MESSAGES } from '../constants/index.js';
import type { ClipIdInput } from '../data/index.js';

export class GetClipUseCase implements UseCase<ClipIdInput, ClipAnemic> {
  constructor(private readonly repository: ClipRepository) {}

  async execute(input: ClipIdInput): Promise<Result<ClipAnemic>> {
    const clip = await this.repository.findById(input.id);
    if (!clip) {
      return Result.fail(new NotFoundError(PUBLISHING_MESSAGES.CLIP, input.id));
    }
    return Result.ok(clip);
  }
}
