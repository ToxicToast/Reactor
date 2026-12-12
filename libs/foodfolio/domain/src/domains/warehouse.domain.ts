import {
  TitledDomain,
  type TitledEventPayload,
} from '@toxictoast/shared-kernel';
import type { WarehouseAnemic } from '../anemics/index.js';
import { WAREHOUSE_MESSAGES } from '../constants/index.js';
import { WarehouseEvents } from '../events/index.js';
import type { WarehouseId } from '../types/index.js';

export class WarehouseDomain extends TitledDomain<WarehouseAnemic> {
  protected readonly events = WarehouseEvents;
  protected readonly messages = WAREHOUSE_MESSAGES;

  protected override toEventPayload(): TitledEventPayload<WarehouseId> {
    return this.titledPayload();
  }
}
