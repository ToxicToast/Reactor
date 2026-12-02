import type {
  ObservedEvent,
  Outbox,
  UnitOfWork,
  UseCase,
} from '@toxictoast/shared-application';
import { Result, type DomainContext } from '@toxictoast/shared-kernel';
import {
  publishObserved,
  socialAccountObserved,
} from '@toxictoast/shared-social';
import type { TikTokAccountRepository } from '@toxictoast/tiktok-domain';
import type { SyncTikTokAccountOutput } from '../data/index.js';
import { accountObservationOf } from '../functions/index.js';
import type { TikTokAccountSource } from '../interfaces/index.js';

/** Follower und Videoanzahl jedes verbundenen Kontos nach social.account */
export class SyncTikTokAccountUseCase implements UseCase<
  void,
  SyncTikTokAccountOutput
> {
  constructor(
    private readonly accounts: TikTokAccountRepository,
    private readonly source: TikTokAccountSource,
    private readonly outbox: Outbox,
    private readonly uow: UnitOfWork,
    private readonly ctx: DomainContext,
  ) {}

  async execute(): Promise<Result<SyncTikTokAccountOutput>> {
    const events: Array<ObservedEvent> = [];
    for (const account of await this.accounts.findConnected()) {
      const profile = await this.source.profile(account);
      events.push(
        socialAccountObserved(this.ctx, accountObservationOf(profile)),
      );
    }

    await publishObserved(this.outbox, this.uow, events);
    return Result.ok({ observed: events.length });
  }
}
