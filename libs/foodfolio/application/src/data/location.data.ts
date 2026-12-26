import type { LocationId } from '@toxictoast/foodfolio-domain';

export interface SetLocationFreezerInput {
  readonly id: LocationId;
  readonly freezer: boolean;
}
