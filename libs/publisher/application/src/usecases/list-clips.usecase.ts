import type { UseCase } from '@toxictoast/shared-application';
import { Result } from '@toxictoast/shared-kernel';
import type { ClipAnemic, ClipRepository } from '@toxictoast/publisher-domain';
import type { ListClipsInput } from '../data/index.js';

/** neueste publish_at zuerst */
export class ListClipsUseCase implements UseCase<
  ListClipsInput,
  Array<ClipAnemic>
> {
  constructor(private readonly repository: ClipRepository) {}

  async execute(input: ListClipsInput): Promise<Result<Array<ClipAnemic>>> {
    return Result.ok(await this.repository.findList(input.limit, input.offset));
  }
}
