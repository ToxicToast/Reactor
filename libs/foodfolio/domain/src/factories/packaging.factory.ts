import type { DomainContext } from '@toxictoast/shared-kernel';
import { TITLED_LABELS } from '../constants/index.js';
import { PackagingEvents } from '../events/index.js';
import type { PackagingId } from '../types/index.js';
import { TitledFactory } from './titled.factory.js';

export class PackagingFactory extends TitledFactory<PackagingId> {
  constructor(ctx: DomainContext) {
    super(ctx, TITLED_LABELS.PACKAGING, PackagingEvents);
  }
}
