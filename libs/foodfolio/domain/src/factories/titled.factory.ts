import {
  Result,
  type DomainContext,
  type Factory,
  type Id,
} from '@toxictoast/shared-kernel';
import type { TitledAnemic } from '../anemics/index.js';
import type { TitledData } from '../data/index.js';
import { TitledDomain } from '../domains/index.js';
import type { TitledEvents } from '../events/index.js';
import { titleOf } from '../functions/index.js';

export class TitledFactory<TId extends Id<string>> implements Factory<
  TitledAnemic<TId>,
  TitledDomain<TId>,
  TitledData
> {
  constructor(
    private readonly ctx: DomainContext,
    readonly label: string,
    private readonly events: TitledEvents,
  ) {}

  reconstitute(anemic: TitledAnemic<TId>): TitledDomain<TId> {
    return new TitledDomain<TId>(
      { ...anemic },
      this.ctx,
      this.events,
      this.label,
    );
  }

  constitute(domain: TitledDomain<TId>): TitledAnemic<TId> {
    return domain.toAnemic();
  }

  createDomain(data: TitledData): Result<TitledDomain<TId>> {
    const title = titleOf(data.title);
    if (title.isFailure) {
      return Result.fail(title.error);
    }

    const domain = new TitledDomain<TId>(
      {
        id: this.ctx.id.generate() as TId,
        title: title.value,
        created_at: this.ctx.date.now(),
        updated_at: null,
        deleted_at: null,
      },
      this.ctx,
      this.events,
      this.label,
    );
    domain.create();
    return Result.ok(domain);
  }
}
