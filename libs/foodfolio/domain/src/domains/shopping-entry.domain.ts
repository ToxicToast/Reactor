import { BaseDomain, ConflictError, Result } from '@toxictoast/shared-kernel';
import type { ShoppingEntryAnemic } from '../anemics/index.js';
import { SHOPPING_ENTRY_MESSAGES } from '../constants/index.js';
import type { ShoppingEntryData } from '../data/index.js';
import {
  ShoppingEntryEvents,
  type ShoppingEntryEventPayload,
} from '../events/index.js';
import { quantityOf, shoppingTargetOf } from '../functions/index.js';

export class ShoppingEntryDomain extends BaseDomain<
  ShoppingEntryAnemic,
  ShoppingEntryEventPayload
> {
  create(): void {
    this.raise(ShoppingEntryEvents.CREATED);
  }

  update(data: ShoppingEntryData): Result<void> {
    if (this.isDeleted) {
      return Result.fail(new ConflictError(SHOPPING_ENTRY_MESSAGES.DELETED));
    }
    const target = shoppingTargetOf(data);
    if (target.isFailure) {
      return Result.fail(target.error);
    }
    const quantity = quantityOf(data.quantity);
    if (quantity.isFailure) {
      return Result.fail(quantity.error);
    }
    if (
      target.value.title === this.state.title &&
      target.value.item_id === this.state.item_id &&
      quantity.value === this.state.quantity
    ) {
      return Result.ok();
    }

    this.state.title = target.value.title;
    this.state.item_id = target.value.item_id;
    this.state.quantity = quantity.value;
    this.touch();
    this.raise(ShoppingEntryEvents.UPDATED);
    return Result.ok();
  }

  check(): Result<void> {
    if (this.isDeleted) {
      return Result.fail(new ConflictError(SHOPPING_ENTRY_MESSAGES.DELETED));
    }
    if (this.state.done_at !== null) {
      return Result.ok();
    }

    this.state.done_at = this.ctx.date.now();
    this.touch();
    this.raise(ShoppingEntryEvents.CHECKED);
    return Result.ok();
  }

  uncheck(): Result<void> {
    if (this.isDeleted) {
      return Result.fail(new ConflictError(SHOPPING_ENTRY_MESSAGES.DELETED));
    }
    if (this.state.done_at === null) {
      return Result.ok();
    }

    this.state.done_at = null;
    this.touch();
    this.raise(ShoppingEntryEvents.UNCHECKED);
    return Result.ok();
  }

  delete(): void {
    this.markDeleted(ShoppingEntryEvents.DELETED);
  }

  restore(): void {
    this.markRestored(ShoppingEntryEvents.RESTORED);
  }

  protected override toEventPayload(): ShoppingEntryEventPayload {
    return {
      id: this.state.id,
      title: this.state.title,
      item_id: this.state.item_id,
      quantity: this.state.quantity,
      done_at: this.state.done_at,
      created_at: this.state.created_at,
      updated_at: this.state.updated_at,
      deleted_at: this.state.deleted_at,
    };
  }
}
