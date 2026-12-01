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
  socialAccountObserved,
} from '@toxictoast/shared-social';
import type { SyncInstagramAccountOutput } from '../data/index.js';
import { accountObservationOf } from '../functions/index.js';
import type { InstagramAccountSource } from '../interfaces/index.js';

/** Follower und Beitragsanzahl jedes verbundenen Kontos nach social.account */
export class SyncInstagramAccountUseCase implements UseCase<
  void,
  SyncInstagramAccountOutput
> {
  constructor(
    private readonly accounts: InstagramAccountRepository,
    private readonly source: InstagramAccountSource,
    private readonly outbox: Outbox,
    private readonly uow: UnitOfWork,
    private readonly ctx: DomainContext,
  ) {}

  async execute(): Promise<Result<SyncInstagramAccountOutput>> {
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
