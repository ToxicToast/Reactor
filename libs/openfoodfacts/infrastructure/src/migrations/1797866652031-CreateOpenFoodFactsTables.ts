import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateOpenFoodFactsTables1797866652031 implements MigrationInterface {
  name = 'CreateOpenFoodFactsTables1797866652031';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "openfoodfacts_products" ("id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL, "updated_at" TIMESTAMP WITH TIME ZONE, "deleted_at" TIMESTAMP WITH TIME ZONE, "ean" text NOT NULL, "name" text, "brand" text, "quantity" text, "amount" double precision, "unit" text, "serving_size" text, "image_url" text, "nutriscore_grade" text, "nova_group" integer, "energy_kcal_100g" double precision, "energy_kcal_serving" double precision, "fat_100g" double precision, "fat_serving" double precision, "saturated_fat_100g" double precision, "saturated_fat_serving" double precision, "carbohydrates_100g" double precision, "carbohydrates_serving" double precision, "sugars_100g" double precision, "sugars_serving" double precision, "fiber_100g" double precision, "fiber_serving" double precision, "proteins_100g" double precision, "proteins_serving" double precision, "salt_100g" double precision, "salt_serving" double precision, "categories" text array NOT NULL, "allergens" text array NOT NULL, "raw" jsonb NOT NULL, "fetched_at" TIMESTAMP WITH TIME ZONE NOT NULL, CONSTRAINT "PK_0ea047d3d595b729a977a6c256d" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "idx_openfoodfacts_products_ean" ON "openfoodfacts_products"  ("ean") WHERE deleted_at IS NULL`,
    );
    await queryRunner.query(
      `CREATE TABLE "outbox" ("event_id" uuid NOT NULL, "event_namespace" character varying(100) NOT NULL, "event_name" character varying(100) NOT NULL, "event_version" integer NOT NULL, "aggregate_id" character varying(64) NOT NULL, "actor_type" character varying(20) NOT NULL, "actor_id" character varying(64), "actor_ip" character varying(45), "correlation_id" uuid, "payload" jsonb NOT NULL, "occurred_at" TIMESTAMP WITH TIME ZONE NOT NULL, "published_at" TIMESTAMP WITH TIME ZONE, "attempts" integer NOT NULL DEFAULT '0', CONSTRAINT "PK_cc0c9e40998e45ecfc5e313429d" PRIMARY KEY ("event_id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_outbox_unpublished" ON "outbox"  ("occurred_at") WHERE published_at IS NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "public"."idx_outbox_unpublished"`);
    await queryRunner.query(`DROP TABLE "outbox"`);
    await queryRunner.query(
      `DROP INDEX "public"."idx_openfoodfacts_products_ean"`,
    );
    await queryRunner.query(`DROP TABLE "openfoodfacts_products"`);
  }
}
