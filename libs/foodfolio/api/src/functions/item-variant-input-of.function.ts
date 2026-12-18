import type { AddItemVariantRequest } from '@toxictoast/contracts-grpc';
import type { AddItemVariantInput } from '@toxictoast/foodfolio-application';
import { parseId, parseOptionalId } from '@toxictoast/shared-grpc';
import { unitOf } from './unit-of.function.js';

/** Hinzufügen und Ändern einer Variante lesen dieselben Felder */
export const itemVariantInputOf = (
  request: AddItemVariantRequest,
): AddItemVariantInput => {
  return {
    item_id: parseId(request.item_id, 'item_id'),
    company_id: parseOptionalId(request.company_id, 'company_id'),
    packaging_id: parseOptionalId(request.packaging_id, 'packaging_id'),
    title: request.title,
    amount: request.amount,
    unit: unitOf(request.unit),
    eans: request.eans,
  };
};
