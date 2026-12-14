import {
  ConflictError,
  Result,
  TitledTreeDomain,
} from '@toxictoast/shared-kernel';
import type { Nullable } from '@toxictoast/shared-types';
import type { LocationAnemic } from '../anemics/index.js';
import { LOCATION_MESSAGES } from '../constants/index.js';
import { LocationEvents, type LocationEventPayload } from '../events/index.js';
import type { LocationId } from '../types/index.js';

export class LocationDomain extends TitledTreeDomain<
  LocationAnemic,
  LocationEventPayload
> {
  protected readonly events = LocationEvents;
  protected readonly messages = LOCATION_MESSAGES;

  /** unter einem gefrorenen Elternteil bleibt ein Ort gefroren */
  setFreezer(freezer: boolean, parentFrozen: boolean): Result<void> {
    if (this.isDeleted) {
      return Result.fail(new ConflictError(this.messages.DELETED));
    }
    if (!freezer && parentFrozen) {
      return Result.fail(new ConflictError(this.messages.FROZEN_PARENT));
    }
    if (freezer === this.state.freezer) {
      return Result.ok();
    }

    this.state.freezer = freezer;
    this.touch();
    this.raise(this.events.UPDATED);
    return Result.ok();
  }

  /** umhängen und dabei freezer vom neuen Elternteil übernehmen */
  changeParentBelow(
    parentId: Nullable<LocationId>,
    parentFrozen: boolean,
  ): Result<void> {
    const moved = this.changeParent(parentId);
    if (moved.isFailure) {
      return moved;
    }
    if (parentFrozen) {
      return this.setFreezer(true, parentFrozen);
    }
    return Result.ok();
  }

  protected override toEventPayload(): LocationEventPayload {
    return {
      ...this.titledTreePayload(),
      freezer: this.state.freezer,
    };
  }
}
