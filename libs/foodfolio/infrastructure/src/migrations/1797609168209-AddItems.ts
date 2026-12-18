import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddItems1797609168209 implements MigrationInterface {
  name = 'AddItems1797609168209';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "items" ("id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL, "updated_at" TIMESTAMP WITH TIME ZONE, "deleted_at" TIMESTAMP WITH TIME ZONE, "title" character varying(100) NOT NULL, "category_id" uuid NOT NULL, "min_sku" integer NOT NULL, "max_sku" integer NOT NULL, CONSTRAINT "PK_ba5885359424c15ca6b9e79bcf6" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_items_title" ON "items"  ("title") WHERE deleted_at IS NULL`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_items_category" ON "items"  ("category_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "item_variants" ("id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL, "updated_at" TIMESTAMP WITH TIME ZONE, "deleted_at" TIMESTAMP WITH TIME ZONE, "title" character varying(100) NOT NULL, "item_id" uuid NOT NULL, "company_id" uuid, "packaging_id" uuid, "amount" double precision NOT NULL, "unit" character varying(10) NOT NULL, CONSTRAINT "PK_d5896ae5b95e6b60d50c6bbe61e" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_item_variants_item" ON "item_variants"  ("item_id") `,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_item_variants_item_title" ON "item_variants"  ("item_id", "title") WHERE deleted_at IS NULL`,
    );
    await queryRunner.query(
      `CREATE TABLE "item_variant_eans" ("variant_id" uuid NOT NULL, "ean" character varying(14) NOT NULL, "active" boolean NOT NULL, CONSTRAINT "PK_5618ae8fdc5e895ae1d01e14049" PRIMARY KEY ("variant_id", "ean"))`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_item_variant_eans_ean" ON "item_variant_eans"  ("ean") WHERE active`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "public"."uq_item_variant_eans_ean"`);
    await queryRunner.query(`DROP TABLE "item_variant_eans"`);
    await queryRunner.query(
      `DROP INDEX "public"."uq_item_variants_item_title"`,
    );
    await queryRunner.query(`DROP INDEX "public"."idx_item_variants_item"`);
    await queryRunner.query(`DROP TABLE "item_variants"`);
    await queryRunner.query(`DROP INDEX "public"."idx_items_category"`);
    await queryRunner.query(`DROP INDEX "public"."uq_items_title"`);
    await queryRunner.query(`DROP TABLE "items"`);
  }
}
