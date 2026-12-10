import type { DomainContext } from '@toxictoast/shared-kernel';
import { TITLED_LABELS } from '../constants/index.js';
import { CompanyEvents } from '../events/index.js';
import type { CompanyId } from '../types/index.js';
import { TitledFactory } from './titled.factory.js';

export class CompanyFactory extends TitledFactory<CompanyId> {
  constructor(ctx: DomainContext) {
    super(ctx, TITLED_LABELS.COMPANY, CompanyEvents);
  }
}
