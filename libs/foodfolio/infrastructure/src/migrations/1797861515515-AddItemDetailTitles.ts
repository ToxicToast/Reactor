import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddItemDetailTitles1797861515515 implements MigrationInterface {
  name = 'AddItemDetailTitles1797861515515';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "item_details" ADD "item_title" character varying(100), ADD "variant_title" character varying(100), ADD "location_title" character varying(100)`,
    );
    await queryRunner.query(
      `UPDATE "item_details" d SET "item_title" = i."title" FROM "items" i WHERE i."id" = d."item_id"`,
    );
    await queryRunner.query(
      `UPDATE "item_details" d SET "variant_title" = v."title" FROM "item_variants" v WHERE v."id" = d."variant_id"`,
    );
    await queryRunner.query(
      `UPDATE "item_details" d SET "location_title" = l."title" FROM "locations" l WHERE l."id" = d."location_id"`,
    );
    await queryRunner.query(
      `UPDATE "item_details" SET "item_title" = COALESCE("item_title", ''), "variant_title" = COALESCE("variant_title", ''), "location_title" = COALESCE("location_title", '')`,
    );
    await queryRunner.query(
      `ALTER TABLE "item_details" ALTER COLUMN "item_title" SET NOT NULL, ALTER COLUMN "variant_title" SET NOT NULL, ALTER COLUMN "location_title" SET NOT NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "item_details" DROP COLUMN "location_title", DROP COLUMN "variant_title", DROP COLUMN "item_title"`,
    );
  }
}
