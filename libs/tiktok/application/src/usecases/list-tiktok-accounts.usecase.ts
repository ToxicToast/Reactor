import type { UseCase } from '@toxictoast/shared-application';
import { Result } from '@toxictoast/shared-kernel';
import type {
  TikTokAccountAnemic,
  TikTokAccountRepository,
} from '@toxictoast/tiktok-domain';

export class ListTikTokAccountsUseCase implements UseCase<
  void,
  Array<TikTokAccountAnemic>
> {
  constructor(private readonly repository: TikTokAccountRepository) {}

  async execute(): Promise<Result<Array<TikTokAccountAnemic>>> {
    return Result.ok(await this.repository.findList());
  }
}
