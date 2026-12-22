import type {
  OpenFoodFactsProductAnemic,
  OpenFoodFactsProductId,
} from '@toxictoast/openfoodfacts-domain';
import type { Mapper } from '@toxictoast/shared-persistence';
import { NUTRIMENT_SUFFIXES } from '../constants/index.js';
import { nutrimentColumnsOf, nutrimentsFromRow } from '../functions/index.js';
import type { OpenFoodFactsProductRow } from '../interfaces/index.js';

export class OpenFoodFactsProductMapper implements Mapper<
  OpenFoodFactsProductAnemic,
  OpenFoodFactsProductRow
> {
  toAnemic(row: OpenFoodFactsProductRow): OpenFoodFactsProductAnemic {
    return {
      id: row.id as OpenFoodFactsProductId,
      ean: row.ean,
      name: row.name,
      brand: row.brand,
      quantity: row.quantity,
      amount: row.amount,
      unit: row.unit,
      serving_size: row.serving_size,
      image_url: row.image_url,
      nutriscore_grade: row.nutriscore_grade,
      nova_group: row.nova_group,
      nutriments_100g: nutrimentsFromRow(row, NUTRIMENT_SUFFIXES.PER_100G),
      nutriments_serving: nutrimentsFromRow(
        row,
        NUTRIMENT_SUFFIXES.PER_SERVING,
      ),
      categories: row.categories,
      allergens: row.allergens,
      raw: row.raw,
      fetched_at: row.fetched_at,
      created_at: row.created_at,
      updated_at: row.updated_at,
      deleted_at: row.deleted_at,
    };
  }

  toRow(anemic: OpenFoodFactsProductAnemic): OpenFoodFactsProductRow {
    return {
      id: anemic.id,
      ean: anemic.ean,
      name: anemic.name,
      brand: anemic.brand,
      quantity: anemic.quantity,
      amount: anemic.amount,
      unit: anemic.unit,
      serving_size: anemic.serving_size,
      image_url: anemic.image_url,
      nutriscore_grade: anemic.nutriscore_grade,
      nova_group: anemic.nova_group,
      ...nutrimentColumnsOf(anemic.nutriments_100g, anemic.nutriments_serving),
      categories: [...anemic.categories],
      allergens: [...anemic.allergens],
      raw: { ...anemic.raw },
      fetched_at: anemic.fetched_at,
      created_at: anemic.created_at,
      updated_at: anemic.updated_at,
      deleted_at: anemic.deleted_at,
    };
  }
}
