import type {
  ObservedEvent,
  Outbox,
  UnitOfWork,
  UseCase,
} from '@toxictoast/shared-application';
import { Result, type DomainContext } from '@toxictoast/shared-kernel';
import { publishObserved, socialPostObserved } from '@toxictoast/shared-social';
import type { TikTokAccountRepository } from '@toxictoast/tiktok-domain';
import type { SyncTikTokPostsOutput } from '../data/index.js';
import { postObservationOf } from '../functions/index.js';
import type { TikTokVideoSource } from '../interfaces/index.js';

/** Import: jedes öffentliche Video des Kontos mit seinem heutigen Stand */
export class SyncTikTokPostsUseCase implements UseCase<
  void,
  SyncTikTokPostsOutput
> {
  constructor(
    private readonly accounts: TikTokAccountRepository,
    private readonly videos: TikTokVideoSource,
    private readonly outbox: Outbox,
    private readonly uow: UnitOfWork,
    private readonly ctx: DomainContext,
  ) {}

  async execute(): Promise<Result<SyncTikTokPostsOutput>> {
    const events: Array<ObservedEvent> = [];
    for (const account of await this.accounts.findConnected()) {
      for (const video of await this.videos.listVideos(account)) {
        events.push(
          socialPostObserved(this.ctx, postObservationOf(account, video)),
        );
      }
    }

    await publishObserved(this.outbox, this.uow, events);
    return Result.ok({ observed: events.length });
  }
}
