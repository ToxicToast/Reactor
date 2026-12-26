import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddShoppingEntries1797858946429 implements MigrationInterface {
  name = 'AddShoppingEntries1797858946429';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "shopping_entries" ("id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL, "updated_at" TIMESTAMP WITH TIME ZONE, "deleted_at" TIMESTAMP WITH TIME ZONE, "title" character varying(100), "item_id" uuid, "quantity" integer NOT NULL, "done_at" TIMESTAMP WITH TIME ZONE, CONSTRAINT "PK_61b9365d61fd19cdfca98360bcc" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_shopping_entries_open_item" ON "shopping_entries"  ("item_id") WHERE deleted_at IS NULL AND done_at IS NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP INDEX "public"."idx_shopping_entries_open_item"`,
    );
    await queryRunner.query(`DROP TABLE "shopping_entries"`);
  }
}
