import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddCategoriesAndLocations1797235404767 implements MigrationInterface {
  name = 'AddCategoriesAndLocations1797235404767';

  public async up(queryRunner: QueryRunner): Promise<void> {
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
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "public"."uq_locations_parent_title"`);
    await queryRunner.query(`DROP INDEX "public"."idx_locations_parent"`);
    await queryRunner.query(`DROP TABLE "locations"`);
    await queryRunner.query(`DROP INDEX "public"."uq_categories_parent_title"`);
    await queryRunner.query(`DROP INDEX "public"."idx_categories_parent"`);
    await queryRunner.query(`DROP TABLE "categories"`);
  }
}
