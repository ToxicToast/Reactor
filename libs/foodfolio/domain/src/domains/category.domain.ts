import {
  TitledTreeDomain,
  type TitledTreeEventPayload,
} from '@toxictoast/shared-kernel';
import type { CategoryAnemic } from '../anemics/index.js';
import { CATEGORY_MESSAGES } from '../constants/index.js';
import { CategoryEvents } from '../events/index.js';
import type { CategoryId } from '../types/index.js';

export class CategoryDomain extends TitledTreeDomain<CategoryAnemic> {
  protected readonly events = CategoryEvents;
  protected readonly messages = CATEGORY_MESSAGES;

  protected override toEventPayload(): TitledTreeEventPayload<CategoryId> {
    return this.titledTreePayload();
  }
}
