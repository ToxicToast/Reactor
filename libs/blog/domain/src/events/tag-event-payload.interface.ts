import type { TitledEventPayload } from '@toxictoast/shared-kernel';
import type { TagId } from '../types/index.js';

export interface TagEventPayload extends TitledEventPayload<TagId> {
  readonly slug: string;
}
