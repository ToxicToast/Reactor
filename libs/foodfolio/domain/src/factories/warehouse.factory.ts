import type { DomainContext } from '@toxictoast/shared-kernel';
import { TITLED_LABELS } from '../constants/index.js';
import { WarehouseEvents } from '../events/index.js';
import type { WarehouseId } from '../types/index.js';
import { TitledFactory } from './titled.factory.js';

export class WarehouseFactory extends TitledFactory<WarehouseId> {
  constructor(ctx: DomainContext) {
    super(ctx, TITLED_LABELS.WAREHOUSE, WarehouseEvents);
  }
}
