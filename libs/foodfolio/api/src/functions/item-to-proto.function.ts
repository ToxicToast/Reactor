import type { Item } from '@toxictoast/contracts-grpc';
import type { ItemAnemic } from '@toxictoast/foodfolio-domain';
import { titledToProto } from '@toxictoast/shared-grpc';
import { itemVariantToProto } from './item-variant-to-proto.function.js';

export const itemToProto = (item: ItemAnemic): Item => {
  return {
    ...titledToProto(item),
    category_id: item.category_id,
    min_sku: item.min_sku,
    max_sku: item.max_sku,
    variants: item.variants.map((variant) => itemVariantToProto(variant)),
  };
};
