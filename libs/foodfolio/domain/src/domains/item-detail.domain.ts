import {
  BaseDomain,
  ConflictError,
  Result,
  type DomainEventDefinition,
} from '@toxictoast/shared-kernel';
import { TIME_MS, type Nullable } from '@toxictoast/shared-types';
import type { ItemDetailAnemic } from '../anemics/index.js';
import { ExpiryNotices, ITEM_DETAIL_MESSAGES } from '../constants/index.js';
import {
  ItemDetailEvents,
  type ItemDetailEventPayload,
} from '../events/index.js';
import { itemDetailStatusOf } from '../functions/index.js';
import type { ExpiryNotice, LocationId } from '../types/index.js';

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

  transfer(locationId: LocationId, locationTitle: string): Result<void> {
    const usable = this.ensureUsable();
    if (usable.isFailure) {
      return usable;
    }
    if (locationId === this.state.location_id) {
      return Result.ok();
    }

    this.state.location_id = locationId;
    this.state.location_title = locationTitle;
    this.changed(ItemDetailEvents.TRANSFERRED);
    return Result.ok();
  }

  /** meldet jede Packung höchstens einmal als bald ablaufend und einmal als abgelaufen */
  checkExpiry(warningDays: number): Nullable<ExpiryNotice> {
    const expiresAt = this.state.expires_at;
    if (this.isDeleted || this.isClosed || expiresAt === null) {
      return null;
    }

    const now = this.ctx.date.now();
    if (expiresAt.getTime() <= now.getTime()) {
      if (this.state.expired_warned_at !== null) {
        return null;
      }
      this.state.expired_warned_at = now;
      this.changed(ItemDetailEvents.EXPIRED);
      return ExpiryNotices.EXPIRED;
    }

    const warnFrom = expiresAt.getTime() - warningDays * TIME_MS.DAY;
    if (now.getTime() < warnFrom || this.state.expiry_warned_at !== null) {
      return null;
    }
    this.state.expiry_warned_at = now;
    this.changed(ItemDetailEvents.EXPIRING);
    return ExpiryNotices.EXPIRING;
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
      item_title: this.state.item_title,
      variant_title: this.state.variant_title,
      location_title: this.state.location_title,
      warehouse_id: this.state.warehouse_id,
      price: this.state.price,
      art_no: this.state.art_no,
      returnable: this.state.returnable,
      purchased_at: this.state.purchased_at,
      expires_at: this.state.expires_at,
      opened_at: this.state.opened_at,
      consumed_at: this.state.consumed_at,
      discarded_at: this.state.discarded_at,
      expiry_warned_at: this.state.expiry_warned_at,
      expired_warned_at: this.state.expired_warned_at,
      status: itemDetailStatusOf(this.state),
      created_at: this.state.created_at,
      updated_at: this.state.updated_at,
      deleted_at: this.state.deleted_at,
    };
  }

  private get isClosed(): boolean {
    return this.state.consumed_at !== null || this.state.discarded_at !== null;
  }

  /** gelöschte und abgeschlossene Einträge lassen sich nicht mehr ändern */
  private ensureUsable(): Result<void> {
    if (this.isDeleted) {
      return Result.fail(new ConflictError(ITEM_DETAIL_MESSAGES.DELETED));
    }
    if (this.isClosed) {
      return Result.fail(new ConflictError(ITEM_DETAIL_MESSAGES.CLOSED));
    }
    return Result.ok();
  }

  private changed(event: DomainEventDefinition): void {
    this.touch();
    this.raise(event);
  }
}
