import type {
  DomainPersistence,
  UseCase,
} from '@toxictoast/shared-application';
import {
  ExpiryNotices,
  type ItemDetailDomain,
  type ItemDetailFactory,
  type ItemDetailRepository,
} from '@toxictoast/foodfolio-domain';
import { Result, type Clock } from '@toxictoast/shared-kernel';
import { TIME_MS } from '@toxictoast/shared-types';
import type { WarnExpiringOutput } from '../../data/index.js';

/** der tägliche Lauf: jede Packung, die bald abläuft oder abgelaufen ist, löst einmal ein Event aus */
export class WarnExpiringItemDetailsUseCase implements UseCase<
  void,
  WarnExpiringOutput
> {
  constructor(
    private readonly factory: ItemDetailFactory,
    private readonly details: ItemDetailRepository,
    private readonly persistence: DomainPersistence,
    private readonly clock: Clock,
    private readonly warningDays: number,
  ) {}

  async execute(): Promise<Result<WarnExpiringOutput>> {
    const until = new Date(
      this.clock.now().getTime() + this.warningDays * TIME_MS.DAY,
    );
    const candidates = await this.details.findExpiringUntil(until);

    const warned: Array<ItemDetailDomain> = [];
    let expiring = 0;
    let expired = 0;
    for (const anemic of candidates) {
      const domain = this.factory.reconstitute(anemic);
      const notice = domain.checkExpiry(this.warningDays);
      if (notice === ExpiryNotices.EXPIRING) {
        expiring++;
      }
      if (notice === ExpiryNotices.EXPIRED) {
        expired++;
      }
      if (notice !== null) {
        warned.push(domain);
      }
    }

    const saved = await this.persistence.persistAll(warned, this.details);
    if (saved.isFailure) {
      return Result.fail(saved.error);
    }
    return Result.ok({ expiring, expired });
  }
}
