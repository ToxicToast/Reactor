import type { TitledTreeAnemic } from '@toxictoast/shared-kernel';
import type { LocationId } from '../types/index.js';

/** Lagerort als Baum: Keller → Gefriertruhe → Schublade 1; freezer wird von oben nach unten weitergegeben */
export interface LocationAnemic extends TitledTreeAnemic<LocationId> {
  readonly freezer: boolean;
}
