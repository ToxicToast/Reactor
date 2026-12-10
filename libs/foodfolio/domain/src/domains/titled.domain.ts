import {
  BaseDomain,
  ConflictError,
  Result,
  type DomainContext,
  type Id,
  type Mutable,
} from '@toxictoast/shared-kernel';
import type { TitledAnemic } from '../anemics/index.js';
import type { TitledEventPayload, TitledEvents } from '../events/index.js';
import { titleOf } from '../functions/index.js';

/** Laden, Marke und Gebinde verhalten sich gleich; nur Events und Name unterscheiden sich. */
export class TitledDomain<TId extends Id<string>> extends BaseDomain<
  TitledAnemic<TId>,
  TitledEventPayload<TId>
> {
  constructor(
    state: Mutable<TitledAnemic<TId>>,
    ctx: DomainContext,
    private readonly events: TitledEvents,
    readonly label: string,
  ) {
    super(state, ctx);
  }

  create(): void {
    this.raise(this.events.CREATED);
  }

  rename(title: string): Result<void> {
    if (this.isDeleted) {
      return Result.fail(new ConflictError(`${this.label} is deleted`));
    }
    const next = titleOf(title);
    if (next.isFailure) {
      return Result.fail(next.error);
    }
    if (next.value === this.state.title) {
      return Result.ok();
    }

    this.state.title = next.value;
    this.touch();
    this.raise(this.events.UPDATED);
    return Result.ok();
  }

  delete(): void {
    this.markDeleted(this.events.DELETED);
  }

  restore(): void {
    this.markRestored(this.events.RESTORED);
  }

  protected override toEventPayload(): TitledEventPayload<TId> {
    return {
      id: this.state.id,
      title: this.state.title,
      created_at: this.state.created_at,
      updated_at: this.state.updated_at,
      deleted_at: this.state.deleted_at,
    };
  }
}
