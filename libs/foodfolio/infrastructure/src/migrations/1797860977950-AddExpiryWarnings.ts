import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddExpiryWarnings1797860977950 implements MigrationInterface {
  name = 'AddExpiryWarnings1797860977950';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "item_details" ADD "expiry_warned_at" TIMESTAMP WITH TIME ZONE`,
    );
    await queryRunner.query(
      `ALTER TABLE "item_details" ADD "expired_warned_at" TIMESTAMP WITH TIME ZONE`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_item_details_expiry" ON "item_details"  ("expires_at") WHERE deleted_at IS NULL AND consumed_at IS NULL AND discarded_at IS NULL AND expired_warned_at IS NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "public"."idx_item_details_expiry"`);
    await queryRunner.query(
      `ALTER TABLE "item_details" DROP COLUMN "expired_warned_at"`,
    );
    await queryRunner.query(
      `ALTER TABLE "item_details" DROP COLUMN "expiry_warned_at"`,
    );
  }
}
