import type { UseCase } from '@toxictoast/shared-application';
import { NotFoundError, Result } from '@toxictoast/shared-kernel';
import {
  accountRefOf,
  type AccountRef,
  type AccountRepository,
  type AccountSnapshotRepository,
} from '@toxictoast/publisher-domain';
import { REPORT_NAMES } from '../constants/index.js';
import type { AccountTimeline } from '../data/index.js';

export class GetAccountTimelineUseCase implements UseCase<
  AccountRef,
  AccountTimeline
> {
  constructor(
    private readonly accounts: AccountRepository,
    private readonly snapshots: AccountSnapshotRepository,
  ) {}

  async execute(input: AccountRef): Promise<Result<AccountTimeline>> {
    const account = await this.accounts.find(input);
    if (!account) {
      return Result.fail(
        new NotFoundError(REPORT_NAMES.ACCOUNT, input.remote_id),
      );
    }
    return Result.ok({
      account,
      snapshots: await this.snapshots.history(accountRefOf(account)),
    });
  }
}
