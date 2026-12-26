import {
  TitledDomain,
  type TitledEventPayload,
} from '@toxictoast/shared-kernel';
import type { PackagingAnemic } from '../anemics/index.js';
import { PACKAGING_MESSAGES } from '../constants/index.js';
import { PackagingEvents } from '../events/index.js';
import type { PackagingId } from '../types/index.js';

export class PackagingDomain extends TitledDomain<PackagingAnemic> {
  protected readonly events = PackagingEvents;
  protected readonly messages = PACKAGING_MESSAGES;

  protected override toEventPayload(): TitledEventPayload<PackagingId> {
    return this.titledPayload();
  }
}
