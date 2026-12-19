import {
  BaseDomain,
  ConflictError,
  Result,
  type DomainEventDefinition,
} from '@toxictoast/shared-kernel';
import type { ItemDetailAnemic } from '../anemics/index.js';
import { ITEM_DETAIL_MESSAGES } from '../constants/index.js';
import {
  ItemDetailEvents,
  type ItemDetailEventPayload,
} from '../events/index.js';
import { itemDetailStatusOf } from '../functions/index.js';
import type { LocationId } from '../types/index.js';

export class ItemDetailDomain extends BaseDomain<
  ItemDetailAnemic,
  ItemDetailEventPayload
> {
  purchase(): void {
    this.raise(ItemDetailEvents.PURCHASED);
  }

  open(): Result<void> {
    const usable = this.ensureUsable();
    if (usable.isFailure) {
      return usable;
    }
    if (this.state.opened_at !== null) {
      return Result.ok();
    }

    this.state.opened_at = this.ctx.date.now();
    this.changed(ItemDetailEvents.OPENED);
    return Result.ok();
  }

  consume(): Result<void> {
    if (this.state.consumed_at !== null) {
      return Result.ok();
    }
    const usable = this.ensureUsable();
    if (usable.isFailure) {
      return usable;
    }

    this.state.consumed_at = this.ctx.date.now();
    this.changed(ItemDetailEvents.CONSUMED);
    return Result.ok();
  }

  discard(): Result<void> {
    if (this.state.discarded_at !== null) {
      return Result.ok();
    }
    const usable = this.ensureUsable();
    if (usable.isFailure) {
      return usable;
    }

    this.state.discarded_at = this.ctx.date.now();
    this.changed(ItemDetailEvents.DISCARDED);
    return Result.ok();
  }

  transfer(locationId: LocationId): Result<void> {
    const usable = this.ensureUsable();
    if (usable.isFailure) {
      return usable;
    }
    if (locationId === this.state.location_id) {
      return Result.ok();
    }

    this.state.location_id = locationId;
    this.changed(ItemDetailEvents.TRANSFERRED);
    return Result.ok();
  }

  delete(): void {
    this.markDeleted(ItemDetailEvents.DELETED);
  }

  restore(): void {
    this.markRestored(ItemDetailEvents.RESTORED);
  }

  protected override toEventPayload(): ItemDetailEventPayload {
    return {
      id: this.state.id,
      item_id: this.state.item_id,
      variant_id: this.state.variant_id,
      location_id: this.state.location_id,
      warehouse_id: this.state.warehouse_id,
      price: this.state.price,
      art_no: this.state.art_no,
      returnable: this.state.returnable,
      purchased_at: this.state.purchased_at,
      expires_at: this.state.expires_at,
      opened_at: this.state.opened_at,
      consumed_at: this.state.consumed_at,
      discarded_at: this.state.discarded_at,
      status: itemDetailStatusOf(this.state),
      created_at: this.state.created_at,
      updated_at: this.state.updated_at,
      deleted_at: this.state.deleted_at,
    };
  }

  /** gelöschte und abgeschlossene Einträge lassen sich nicht mehr ändern */
  private ensureUsable(): Result<void> {
    if (this.isDeleted) {
      return Result.fail(new ConflictError(ITEM_DETAIL_MESSAGES.DELETED));
    }
    if (this.state.consumed_at !== null || this.state.discarded_at !== null) {
      return Result.fail(new ConflictError(ITEM_DETAIL_MESSAGES.CLOSED));
    }
    return Result.ok();
  }

  private changed(event: DomainEventDefinition): void {
    this.touch();
    this.raise(event);
  }
}
