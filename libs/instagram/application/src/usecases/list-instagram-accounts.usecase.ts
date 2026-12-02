import type { UseCase } from '@toxictoast/shared-application';
import { Result } from '@toxictoast/shared-kernel';
import type {
  InstagramAccountAnemic,
  InstagramAccountRepository,
} from '@toxictoast/instagram-domain';

export class ListInstagramAccountsUseCase implements UseCase<
  void,
  Array<InstagramAccountAnemic>
> {
  constructor(private readonly repository: InstagramAccountRepository) {}

  async execute(): Promise<Result<Array<InstagramAccountAnemic>>> {
    return Result.ok(await this.repository.findList());
  }
}
