import type { Nullable } from '@toxictoast/shared-types';

/** "16 Dose" mit Verpackung, sonst nur "16" */
export const bringSpecificationOf = (
  quantity: number,
  packaging: Nullable<string>,
): string => {
  if (packaging === null) {
    return `${quantity}`;
  }
  return `${quantity} ${packaging}`;
};
