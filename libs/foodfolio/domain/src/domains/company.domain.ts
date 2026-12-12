import {
  TitledDomain,
  type TitledEventPayload,
} from '@toxictoast/shared-kernel';
import type { CompanyAnemic } from '../anemics/index.js';
import { COMPANY_MESSAGES } from '../constants/index.js';
import { CompanyEvents } from '../events/index.js';
import type { CompanyId } from '../types/index.js';

export class CompanyDomain extends TitledDomain<CompanyAnemic> {
  protected readonly events = CompanyEvents;
  protected readonly messages = COMPANY_MESSAGES;

  protected override toEventPayload(): TitledEventPayload<CompanyId> {
    return this.titledPayload();
  }
}
