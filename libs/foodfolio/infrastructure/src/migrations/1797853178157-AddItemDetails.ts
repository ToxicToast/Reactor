import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddItemDetails1797853178157 implements MigrationInterface {
  name = 'AddItemDetails1797853178157';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "item_details" ("id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL, "updated_at" TIMESTAMP WITH TIME ZONE, "deleted_at" TIMESTAMP WITH TIME ZONE, "item_id" uuid NOT NULL, "variant_id" uuid NOT NULL, "location_id" uuid NOT NULL, "warehouse_id" uuid, "price" numeric(10,2), "art_no" character varying(50), "returnable" boolean NOT NULL DEFAULT false, "purchased_at" TIMESTAMP WITH TIME ZONE NOT NULL, "expires_at" TIMESTAMP WITH TIME ZONE, "opened_at" TIMESTAMP WITH TIME ZONE, "consumed_at" TIMESTAMP WITH TIME ZONE, "discarded_at" TIMESTAMP WITH TIME ZONE, CONSTRAINT "PK_5454cdc4a554db3678109d12533" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_item_details_stock" ON "item_details"  ("item_id", "expires_at") WHERE deleted_at IS NULL AND consumed_at IS NULL AND discarded_at IS NULL`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_item_details_location" ON "item_details"  ("location_id") `,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "public"."idx_item_details_location"`);
    await queryRunner.query(`DROP INDEX "public"."idx_item_details_stock"`);
    await queryRunner.query(`DROP TABLE "item_details"`);
  }
}
