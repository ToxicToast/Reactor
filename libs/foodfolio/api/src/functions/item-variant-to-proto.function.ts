import type { ItemVariant } from '@toxictoast/contracts-grpc';
import type { ItemVariantAnemic } from '@toxictoast/foodfolio-domain';
import { titledToProto } from '@toxictoast/shared-grpc';

/** eine Variante hat ID, Titel und Zeitstempel wie Stammdaten mit Titel */
export const itemVariantToProto = (variant: ItemVariantAnemic): ItemVariant => {
  return {
    ...titledToProto(variant),
    company_id: variant.company_id ?? undefined,
    packaging_id: variant.packaging_id ?? undefined,
    amount: variant.amount,
    unit: variant.unit,
    eans: [...variant.eans],
  };
};
