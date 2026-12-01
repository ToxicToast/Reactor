import type {
  ObservedEvent,
  Outbox,
  UnitOfWork,
  UseCase,
} from '@toxictoast/shared-application';
import { Result, type DomainContext } from '@toxictoast/shared-kernel';
import type { InstagramAccountRepository } from '@toxictoast/instagram-domain';
import { publishObserved, socialPostObserved } from '@toxictoast/shared-social';
import type { SyncInstagramPostsOutput } from '../data/index.js';
import { postObservationOf } from '../functions/index.js';
import type {
  InstagramInsightsSource,
  InstagramMediaSource,
} from '../interfaces/index.js';

/** Import: jeder Beitrag des Kontos mit seinem heutigen Stand */
export class SyncInstagramPostsUseCase implements UseCase<
  void,
  SyncInstagramPostsOutput
> {
  constructor(
    private readonly accounts: InstagramAccountRepository,
    private readonly media: InstagramMediaSource,
    private readonly insights: InstagramInsightsSource,
    private readonly outbox: Outbox,
    private readonly uow: UnitOfWork,
    private readonly ctx: DomainContext,
  ) {}

  async execute(): Promise<Result<SyncInstagramPostsOutput>> {
    const events: Array<ObservedEvent> = [];
    for (const account of await this.accounts.findConnected()) {
      const ids = await this.media.listMediaIds(account);
      for (const media of await this.media.media(account, ids)) {
        const insights = await this.insights.mediaInsights(account, media);
        events.push(
          socialPostObserved(
            this.ctx,
            postObservationOf(account, media, insights),
          ),
        );
      }
    }

    await publishObserved(this.outbox, this.uow, events);
    return Result.ok({ observed: events.length });
  }
}
