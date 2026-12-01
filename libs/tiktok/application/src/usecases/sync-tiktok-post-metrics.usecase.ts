import type {
  ObservedEvent,
  Outbox,
  UnitOfWork,
  UseCase,
} from '@toxictoast/shared-application';
import { Result, type DomainContext } from '@toxictoast/shared-kernel';
import {
  publishObserved,
  SocialPlatforms,
  socialPostCheckFailed,
  socialPostObserved,
} from '@toxictoast/shared-social';
import type { TikTokAccountRepository } from '@toxictoast/tiktok-domain';
import { TIKTOK_MESSAGES } from '../constants/index.js';
import type {
  SyncTikTokPostMetricsInput,
  SyncTikTokPostMetricsOutput,
} from '../data/index.js';
import { postObservationOf } from '../functions/index.js';
import type { TikTokVideoSource } from '../interfaces/index.js';

/**
 * Für den Cronjob: die fälligen Videos aus dem publisher-service. Ein Video,
 * das TikTok nicht mehr liefert, ist ein Fehlversuch. Ein Ausfall der ganzen
 * Abfrage wirft dagegen und bringt kein Video näher ans Aussetzen.
 */
export class SyncTikTokPostMetricsUseCase implements UseCase<
  SyncTikTokPostMetricsInput,
  SyncTikTokPostMetricsOutput
> {
  constructor(
    private readonly accounts: TikTokAccountRepository,
    private readonly videos: TikTokVideoSource,
    private readonly outbox: Outbox,
    private readonly uow: UnitOfWork,
    private readonly ctx: DomainContext,
  ) {}

  async execute(
    input: SyncTikTokPostMetricsInput,
  ): Promise<Result<SyncTikTokPostMetricsOutput>> {
    const [account] = await this.accounts.findConnected();
    if (!account || input.remote_ids.length === 0) {
      return Result.ok({ observed: 0, failed: 0 });
    }

    const found = new Map(
      (await this.videos.videos(account, input.remote_ids)).map((video) => {
        return [video.video_id, video];
      }),
    );

    const events: Array<ObservedEvent> = [];
    let failed = 0;
    for (const remoteId of input.remote_ids) {
      const video = found.get(remoteId);
      if (!video) {
        failed++;
        events.push(
          socialPostCheckFailed(this.ctx, {
            platform: SocialPlatforms.TIKTOK,
            remote_id: remoteId,
            error: TIKTOK_MESSAGES.VIDEO_NOT_FOUND,
          }),
        );
        continue;
      }

      events.push(
        socialPostObserved(this.ctx, postObservationOf(account, video)),
      );
    }

    await publishObserved(this.outbox, this.uow, events);
    return Result.ok({ observed: events.length - failed, failed });
  }
}
