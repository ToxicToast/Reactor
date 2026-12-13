import type { TitledTreeAnemic } from '@toxictoast/shared-kernel';
import type { CategoryId } from '../types/index.js';

/** Warengruppe als Baum: Getränke → Softdrinks */
export type CategoryAnemic = TitledTreeAnemic<CategoryId>;
