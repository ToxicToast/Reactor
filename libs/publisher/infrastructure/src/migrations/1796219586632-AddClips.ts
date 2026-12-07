import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddClips1796219586632 implements MigrationInterface {
  name = 'AddClips1796219586632';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "clips" ("id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL, "updated_at" TIMESTAMP WITH TIME ZONE, "deleted_at" TIMESTAMP WITH TIME ZONE, "object_key" character varying(300) NOT NULL, "filename" character varying(255) NOT NULL, "mime_type" character varying(100) NOT NULL, "size" integer NOT NULL, "upload_status" character varying(24) NOT NULL, "publish_at" TIMESTAMP WITH TIME ZONE NOT NULL, "status" character varying(24) NOT NULL, CONSTRAINT "uq_clips_object_key" UNIQUE ("object_key"), CONSTRAINT "PK_cdb959a37f95935a5d30460dc3c" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_clips_due" ON "clips"  ("status", "publish_at") `,
    );
    await queryRunner.query(
      `CREATE TABLE "clip_targets" ("clip_id" uuid NOT NULL, "platform" character varying(16) NOT NULL, "status" character varying(24) NOT NULL, "title" character varying(100), "caption" text, "privacy" character varying(16), "remote_id" character varying(64), "attempts" integer NOT NULL, "next_attempt_at" TIMESTAMP WITH TIME ZONE, "lease_expires_at" TIMESTAMP WITH TIME ZONE, "last_error" character varying(500), "published_at" TIMESTAMP WITH TIME ZONE, CONSTRAINT "PK_1251738f5398ef7d35e734d7be3" PRIMARY KEY ("clip_id", "platform"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_clip_targets_status" ON "clip_targets"  ("status") `,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "public"."idx_clip_targets_status"`);
    await queryRunner.query(`DROP TABLE "clip_targets"`);
    await queryRunner.query(`DROP INDEX "public"."idx_clips_due"`);
    await queryRunner.query(`DROP TABLE "clips"`);
  }
}
