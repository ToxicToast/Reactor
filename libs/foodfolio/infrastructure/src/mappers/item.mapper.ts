import type {
  CategoryId,
  CompanyId,
  ItemAnemic,
  ItemId,
  ItemVariantAnemic,
  ItemVariantId,
  PackagingId,
} from '@toxictoast/foodfolio-domain';
import type { Nullable } from '@toxictoast/shared-types';
import type {
  ItemRow,
  ItemVariantEanRow,
  ItemVariantRow,
} from '../interfaces/index.js';

/** ein Item ist eine Zeile plus seine Varianten und deren EANs; deshalb nicht der Mapper aus shared-persistence */
export class ItemMapper {
  toAnemic(
    row: ItemRow,
    variants: ReadonlyArray<ItemVariantRow>,
    eans: ReadonlyArray<ItemVariantEanRow>,
  ): ItemAnemic {
    return {
      id: row.id as ItemId,
      title: row.title,
      category_id: row.category_id as CategoryId,
      min_sku: row.min_sku,
      max_sku: row.max_sku,
      variants: variants.map((variant) => this.toVariant(variant, eans)),
      created_at: row.created_at,
      updated_at: row.updated_at,
      deleted_at: row.deleted_at,
    };
  }

  toRow(anemic: ItemAnemic): ItemRow {
    return {
      id: anemic.id,
      title: anemic.title,
      category_id: anemic.category_id,
      min_sku: anemic.min_sku,
      max_sku: anemic.max_sku,
      created_at: anemic.created_at,
      updated_at: anemic.updated_at,
      deleted_at: anemic.deleted_at,
    };
  }

  toVariantRows(anemic: ItemAnemic): Array<ItemVariantRow> {
    return anemic.variants.map((variant) => {
      return {
        id: variant.id,
        item_id: anemic.id,
        company_id: variant.company_id,
        packaging_id: variant.packaging_id,
        title: variant.title,
        amount: variant.amount,
        unit: variant.unit,
        created_at: variant.created_at,
        updated_at: variant.updated_at,
        deleted_at: variant.deleted_at,
      };
    });
  }

  toEanRows(anemic: ItemAnemic): Array<ItemVariantEanRow> {
    return anemic.variants.flatMap((variant) => {
      const active = anemic.deleted_at === null && variant.deleted_at === null;
      return variant.eans.map((ean) => {
        return { variant_id: variant.id, ean, active };
      });
    });
  }

  private toVariant(
    row: ItemVariantRow,
    eans: ReadonlyArray<ItemVariantEanRow>,
  ): ItemVariantAnemic {
    return {
      id: row.id as ItemVariantId,
      company_id: row.company_id as Nullable<CompanyId>,
      packaging_id: row.packaging_id as Nullable<PackagingId>,
      title: row.title,
      amount: row.amount,
      unit: row.unit,
      eans: eans
        .filter((ean) => ean.variant_id === row.id)
        .map((ean) => ean.ean),
      created_at: row.created_at,
      updated_at: row.updated_at,
      deleted_at: row.deleted_at,
    };
  }
}
