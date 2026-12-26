import {
  ConflictError,
  NotFoundError,
  Result,
  TitledDomain,
} from '@toxictoast/shared-kernel';
import type { Nullable } from '@toxictoast/shared-types';
import type { ItemAnemic, ItemVariantAnemic } from '../anemics/index.js';
import { ITEM_MESSAGES } from '../constants/index.js';
import type { ItemStockLimits, ItemVariantData } from '../data/index.js';
import { ItemEvents, type ItemEventPayload } from '../events/index.js';
import { stockLimitsOf, variantDataOf } from '../functions/index.js';
import type { CategoryId, ItemVariantId } from '../types/index.js';

export class ItemDomain extends TitledDomain<ItemAnemic, ItemEventPayload> {
  protected readonly events = ItemEvents;
  protected readonly messages = ITEM_MESSAGES;

  changeCategory(categoryId: CategoryId): Result<void> {
    if (this.isDeleted) {
      return Result.fail(new ConflictError(this.messages.DELETED));
    }
    if (categoryId === this.state.category_id) {
      return Result.ok();
    }

    this.state.category_id = categoryId;
    this.touch();
    this.raise(this.events.UPDATED);
    return Result.ok();
  }

  setStockLimits(limits: ItemStockLimits): Result<void> {
    if (this.isDeleted) {
      return Result.fail(new ConflictError(this.messages.DELETED));
    }
    const valid = stockLimitsOf(limits);
    if (valid.isFailure) {
      return Result.fail(valid.error);
    }
    if (
      valid.value.min_sku === this.state.min_sku &&
      valid.value.max_sku === this.state.max_sku
    ) {
      return Result.ok();
    }

    this.state.min_sku = valid.value.min_sku;
    this.state.max_sku = valid.value.max_sku;
    this.touch();
    this.raise(this.events.UPDATED);
    return Result.ok();
  }

  addVariant(data: ItemVariantData): Result<ItemVariantAnemic> {
    if (this.isDeleted) {
      return Result.fail(new ConflictError(this.messages.DELETED));
    }
    const valid = variantDataOf(data);
    if (valid.isFailure) {
      return Result.fail(valid.error);
    }
    const free = this.ensureVariantFree(valid.value, null);
    if (free.isFailure) {
      return Result.fail(free.error);
    }

    const variant: ItemVariantAnemic = {
      id: this.ctx.id.generate<'ItemVariant'>(),
      ...valid.value,
      created_at: this.ctx.date.now(),
      updated_at: null,
      deleted_at: null,
    };
    this.state.variants = [...this.state.variants, variant];
    this.touch();
    this.raise(this.events.VARIANT_ADDED);
    return Result.ok(variant);
  }

  updateVariant(id: ItemVariantId, data: ItemVariantData): Result<void> {
    if (this.isDeleted) {
      return Result.fail(new ConflictError(this.messages.DELETED));
    }
    const variant = this.variantOf(id);
    if (variant.isFailure) {
      return Result.fail(variant.error);
    }
    if (variant.value.deleted_at !== null) {
      return Result.fail(new ConflictError(this.messages.VARIANT_DELETED));
    }
    const valid = variantDataOf(data);
    if (valid.isFailure) {
      return Result.fail(valid.error);
    }
    const free = this.ensureVariantFree(valid.value, id);
    if (free.isFailure) {
      return Result.fail(free.error);
    }

    this.replaceVariant({
      ...variant.value,
      ...valid.value,
      updated_at: this.ctx.date.now(),
    });
    this.touch();
    this.raise(this.events.VARIANT_UPDATED);
    return Result.ok();
  }

  removeVariant(id: ItemVariantId): Result<void> {
    if (this.isDeleted) {
      return Result.fail(new ConflictError(this.messages.DELETED));
    }
    const variant = this.variantOf(id);
    if (variant.isFailure) {
      return Result.fail(variant.error);
    }
    if (variant.value.deleted_at !== null) {
      return Result.ok();
    }

    const now = this.ctx.date.now();
    this.replaceVariant({ ...variant.value, updated_at: now, deleted_at: now });
    this.touch();
    this.raise(this.events.VARIANT_REMOVED);
    return Result.ok();
  }

  /** Titel und EANs müssen unter den aktiven Varianten noch frei sein */
  restoreVariant(id: ItemVariantId): Result<void> {
    if (this.isDeleted) {
      return Result.fail(new ConflictError(this.messages.DELETED));
    }
    const variant = this.variantOf(id);
    if (variant.isFailure) {
      return Result.fail(variant.error);
    }
    if (variant.value.deleted_at === null) {
      return Result.ok();
    }
    const free = this.ensureVariantFree(variant.value, id);
    if (free.isFailure) {
      return Result.fail(free.error);
    }

    this.replaceVariant({
      ...variant.value,
      updated_at: this.ctx.date.now(),
      deleted_at: null,
    });
    this.touch();
    this.raise(this.events.VARIANT_RESTORED);
    return Result.ok();
  }

  protected override toEventPayload(): ItemEventPayload {
    return {
      ...this.titledPayload(),
      category_id: this.state.category_id,
      min_sku: this.state.min_sku,
      max_sku: this.state.max_sku,
      variants: this.state.variants,
    };
  }

  private variantOf(id: ItemVariantId): Result<ItemVariantAnemic> {
    const variant = this.state.variants.find((item) => item.id === id);
    if (!variant) {
      return Result.fail(new NotFoundError(this.messages.VARIANT, id));
    }
    return Result.ok(variant);
  }

  /** gegen die anderen aktiven Varianten: Titel ohne Groß- und Kleinschreibung, EANs exakt */
  private ensureVariantFree(
    data: Pick<ItemVariantData, 'title' | 'eans'>,
    ownId: Nullable<ItemVariantId>,
  ): Result<void> {
    const others = this.state.variants.filter((variant) => {
      return variant.id !== ownId && variant.deleted_at === null;
    });
    const title = data.title.toLowerCase();
    if (others.some((variant) => variant.title.toLowerCase() === title)) {
      return Result.fail(new ConflictError(this.messages.VARIANT_TITLE_TAKEN));
    }
    const taken = new Set(others.flatMap((variant) => variant.eans));
    if (data.eans.some((ean) => taken.has(ean))) {
      return Result.fail(new ConflictError(this.messages.EAN_TAKEN));
    }
    return Result.ok();
  }

  private replaceVariant(next: ItemVariantAnemic): void {
    this.state.variants = this.state.variants.map((variant) => {
      return variant.id === next.id ? next : variant;
    });
  }
}
