import type {
  ObservedEvent,
  Outbox,
  UnitOfWork,
  UseCase,
} from '@toxictoast/shared-application';
import { Result, type DomainContext } from '@toxictoast/shared-kernel';
import type { InstagramAccountRepository } from '@toxictoast/instagram-domain';
import {
  publishObserved,
  SocialPlatforms,
  socialPostCheckFailed,
  socialPostObserved,
} from '@toxictoast/shared-social';
import { INSTAGRAM_MESSAGES } from '../constants/index.js';
import type {
  SyncInstagramPostMetricsInput,
  SyncInstagramPostMetricsOutput,
} from '../data/index.js';
import { postObservationOf } from '../functions/index.js';
import type {
  InstagramInsightsSource,
  InstagramMediaSource,
} from '../interfaces/index.js';

/**
 * Für den Cronjob: die fälligen Beiträge aus dem publisher-service. Ein
 * Beitrag, den Meta nicht mehr kennt, ist ein Fehlversuch. Ein Ausfall der
 * ganzen Abfrage wirft dagegen und bringt keinen Beitrag näher ans Aussetzen.
 */
export class SyncInstagramPostMetricsUseCase implements UseCase<
  SyncInstagramPostMetricsInput,
  SyncInstagramPostMetricsOutput
> {
  constructor(
    private readonly accounts: InstagramAccountRepository,
    private readonly media: InstagramMediaSource,
    private readonly insights: InstagramInsightsSource,
    private readonly outbox: Outbox,
    private readonly uow: UnitOfWork,
    private readonly ctx: DomainContext,
  ) {}

  async execute(
    input: SyncInstagramPostMetricsInput,
  ): Promise<Result<SyncInstagramPostMetricsOutput>> {
    const [account] = await this.accounts.findConnected();
    if (!account || input.remote_ids.length === 0) {
      return Result.ok({ observed: 0, failed: 0 });
    }

    const found = new Map(
      (await this.media.media(account, input.remote_ids)).map((media) => {
        return [media.media_id, media];
      }),
    );

    const events: Array<ObservedEvent> = [];
    let failed = 0;
    for (const remoteId of input.remote_ids) {
      const media = found.get(remoteId);
      if (!media) {
        failed++;
        events.push(
          socialPostCheckFailed(this.ctx, {
            platform: SocialPlatforms.INSTAGRAM,
            remote_id: remoteId,
            error: INSTAGRAM_MESSAGES.MEDIA_NOT_FOUND,
          }),
        );
        continue;
      }

      const insights = await this.insights.mediaInsights(account, media);
      events.push(
        socialPostObserved(
          this.ctx,
          postObservationOf(account, media, insights),
        ),
      );
    }

    await publishObserved(this.outbox, this.uow, events);
    return Result.ok({ observed: events.length - failed, failed });
  }
}
