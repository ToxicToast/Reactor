import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddCategoriesAndLocations1797235404767 implements MigrationInterface {
  name = 'AddCategoriesAndLocations1797235404767';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "warehouses" ("id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL, "updated_at" TIMESTAMP WITH TIME ZONE, "deleted_at" TIMESTAMP WITH TIME ZONE, "title" character varying(100) NOT NULL, CONSTRAINT "PK_56ae21ee2432b2270b48867e4be" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_warehouses_title" ON "warehouses"  ("title") WHERE deleted_at IS NULL`,
    );
    await queryRunner.query(
      `CREATE TABLE "companies" ("id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL, "updated_at" TIMESTAMP WITH TIME ZONE, "deleted_at" TIMESTAMP WITH TIME ZONE, "title" character varying(100) NOT NULL, CONSTRAINT "PK_d4bc3e82a314fa9e29f652c2c22" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_companies_title" ON "companies"  ("title") WHERE deleted_at IS NULL`,
    );
    await queryRunner.query(
      `CREATE TABLE "packagings" ("id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL, "updated_at" TIMESTAMP WITH TIME ZONE, "deleted_at" TIMESTAMP WITH TIME ZONE, "title" character varying(100) NOT NULL, CONSTRAINT "PK_31762e836460dcae7db53c3ae28" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_packagings_title" ON "packagings"  ("title") WHERE deleted_at IS NULL`,
    );
    await queryRunner.query(
      `CREATE TABLE "categories" ("id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL, "updated_at" TIMESTAMP WITH TIME ZONE, "deleted_at" TIMESTAMP WITH TIME ZONE, "title" character varying(100) NOT NULL, "parent_id" uuid, CONSTRAINT "PK_24dbc6126a28ff948da33e97d3b" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_categories_parent" ON "categories"  ("parent_id") `,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_categories_parent_title" ON "categories"  ("parent_id", "title") WHERE deleted_at IS NULL`,
    );
    await queryRunner.query(
      `CREATE TABLE "locations" ("id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL, "updated_at" TIMESTAMP WITH TIME ZONE, "deleted_at" TIMESTAMP WITH TIME ZONE, "title" character varying(100) NOT NULL, "parent_id" uuid, "freezer" boolean NOT NULL DEFAULT false, CONSTRAINT "PK_7cc1c9e3853b94816c094825e74" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_locations_parent" ON "locations"  ("parent_id") `,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_locations_parent_title" ON "locations"  ("parent_id", "title") WHERE deleted_at IS NULL`,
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
    await queryRunner.query(`DROP INDEX "public"."uq_locations_parent_title"`);
    await queryRunner.query(`DROP INDEX "public"."idx_locations_parent"`);
    await queryRunner.query(`DROP TABLE "locations"`);
    await queryRunner.query(`DROP INDEX "public"."uq_categories_parent_title"`);
    await queryRunner.query(`DROP INDEX "public"."idx_categories_parent"`);
    await queryRunner.query(`DROP TABLE "categories"`);
    await queryRunner.query(`DROP INDEX "public"."uq_packagings_title"`);
    await queryRunner.query(`DROP TABLE "packagings"`);
    await queryRunner.query(`DROP INDEX "public"."uq_companies_title"`);
    await queryRunner.query(`DROP TABLE "companies"`);
    await queryRunner.query(`DROP INDEX "public"."uq_warehouses_title"`);
    await queryRunner.query(`DROP TABLE "warehouses"`);
  }
}
