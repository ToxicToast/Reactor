import type { TitledAnemic } from '@toxictoast/shared-kernel';
import type { TagId } from '../types/index.js';

export interface TagAnemic extends TitledAnemic<TagId> {
  readonly slug: string;
}
