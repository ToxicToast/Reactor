import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddClipTargetPostLink1796638742589 implements MigrationInterface {
  name = 'AddClipTargetPostLink1796638742589';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "clip_targets" ADD "post_remote_id" character varying(64)`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_clip_targets_post" ON "clip_targets"  ("platform", "post_remote_id") `,
    );
    /** bei YouTube und Instagram ist die gemeldete ID schon der Post; TikTok folgt über den Nachlauf */
    await queryRunner.query(
      `UPDATE "clip_targets" SET "post_remote_id" = "remote_id"
       WHERE "status" = 'published' AND "platform" IN ('youtube', 'instagram') AND "remote_id" IS NOT NULL`,
    );
    await queryRunner.query(
      `UPDATE "posts" AS p SET "origin" = 'published'
       FROM "clip_targets" AS t
       WHERE t."platform" = p."platform" AND t."post_remote_id" = p."remote_id"`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "public"."idx_clip_targets_post"`);
    await queryRunner.query(
      `ALTER TABLE "clip_targets" DROP COLUMN "post_remote_id"`,
    );
  }
}
