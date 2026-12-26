import type { ItemAnemic, ItemRepository } from '@toxictoast/foodfolio-domain';
import {
  TypeOrmTableRepository,
  type TransactionContext,
} from '@toxictoast/shared-persistence';
import type { Nullable, Optional } from '@toxictoast/shared-types';
import { In, type DataSource, type SelectQueryBuilder } from 'typeorm';
import type {
  ItemRow,
  ItemVariantEanRow,
  ItemVariantRow,
} from '../interfaces/index.js';
import { ItemMapper } from '../mappers/index.js';
import {
  ItemSchema,
  ItemVariantEanSchema,
  ItemVariantSchema,
} from '../schemas/index.js';

export class TypeOrmItemRepository
  extends TypeOrmTableRepository<ItemRow>
  implements ItemRepository
{
  private readonly mapper = new ItemMapper();

  constructor(dataSource: DataSource, context: TransactionContext) {
    super(dataSource, context, ItemSchema);
  }

  /** Varianten und EANs werden ersetzt; DomainPersistence schreibt in einer Transaktion */
  async save(anemic: ItemAnemic): Promise<ItemAnemic> {
    await this.repository().save(this.mapper.toRow(anemic));

    const variants = this.repositoryOf(ItemVariantSchema);
    const eans = this.repositoryOf(ItemVariantEanSchema);
    const variantRows = this.mapper.toVariantRows(anemic);
    if (variantRows.length > 0) {
      await eans.delete({ variant_id: In(variantRows.map((row) => row.id)) });
    }
    await variants.delete({ item_id: anemic.id });
    if (variantRows.length > 0) {
      await variants.insert(variantRows);
    }
    const eanRows = this.mapper.toEanRows(anemic);
    if (eanRows.length > 0) {
      await eans.insert(eanRows);
    }
    return anemic;
  }

  findById(
    id: ItemAnemic['id'],
    withDeleted = false,
  ): Promise<Nullable<ItemAnemic>> {
    return this.first(this.query(withDeleted).andWhere('i.id = :id', { id }));
  }

  async findList(
    limit?: Optional<number>,
    offset?: Optional<number>,
    withDeleted = false,
  ): Promise<Array<ItemAnemic>> {
    return this.withVariants(
      await this.query(withDeleted)
        .orderBy('i.created_at', 'DESC')
        .take(limit)
        .skip(offset)
        .getMany(),
    );
  }

  findByTitle(title: string): Promise<Nullable<ItemAnemic>> {
    return this.first(
      this.query(false).andWhere('LOWER(i.title) = LOWER(:title)', { title }),
    );
  }

  findByEan(ean: string): Promise<Nullable<ItemAnemic>> {
    const variants = ItemVariantSchema.options.tableName;
    const eans = ItemVariantEanSchema.options.tableName;
    return this.first(
      this.query(false).andWhere(
        `i.id IN (SELECT v.item_id FROM ${variants} v
          JOIN ${eans} e ON e.variant_id = v.id
          WHERE e.ean = :ean AND e.active)`,
        { ean },
      ),
    );
  }

  private query(withDeleted: boolean): SelectQueryBuilder<ItemRow> {
    const query = this.repository().createQueryBuilder('i');
    if (!withDeleted) {
      query.andWhere('i.deleted_at IS NULL');
    }
    return query;
  }

  private async first(
    query: SelectQueryBuilder<ItemRow>,
  ): Promise<Nullable<ItemAnemic>> {
    const [item] = await this.withVariants(await query.getMany());
    return item ?? null;
  }

  /** Varianten und EANs aller Items in zwei Abfragen */
  private async withVariants(
    rows: ReadonlyArray<ItemRow>,
  ): Promise<Array<ItemAnemic>> {
    if (rows.length === 0) {
      return [];
    }
    const variants = await this.repositoryOf(ItemVariantSchema).find({
      where: { item_id: In(rows.map((row) => row.id)) },
      order: { created_at: 'ASC' },
    });
    const eans =
      variants.length === 0
        ? []
        : await this.repositoryOf(ItemVariantEanSchema).find({
            where: { variant_id: In(variants.map((variant) => variant.id)) },
          });

    const byItem = new Map<string, Array<ItemVariantRow>>();
    for (const variant of variants) {
      const entries = byItem.get(variant.item_id) ?? [];
      entries.push(variant);
      byItem.set(variant.item_id, entries);
    }
    return rows.map((row) => {
      return this.mapper.toAnemic(
        row,
        byItem.get(row.id) ?? [],
        eans as ReadonlyArray<ItemVariantEanRow>,
      );
    });
  }
}
