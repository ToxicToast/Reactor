import type { UseCase } from '@toxictoast/shared-application';
import { Result } from '@toxictoast/shared-kernel';
import type {
  AccountRepository,
  AccountSnapshotRepository,
} from '@toxictoast/publisher-domain';
import type { ReportAccount } from '../data/index.js';

/** alle Konten mit ihrem neuesten Stand */
export class ListReportAccountsUseCase implements UseCase<
  void,
  Array<ReportAccount>
> {
  constructor(
    private readonly accounts: AccountRepository,
    private readonly snapshots: AccountSnapshotRepository,
  ) {}

  async execute(): Promise<Result<Array<ReportAccount>>> {
    const reports: Array<ReportAccount> = [];
    for (const account of await this.accounts.list()) {
      reports.push({ account, latest: await this.snapshots.latest(account) });
    }
    return Result.ok(reports);
  }
}
