import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateYouTubeTables1795889615330 implements MigrationInterface {
  name = 'CreateYouTubeTables1795889615330';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "youtube_channels" ("id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL, "updated_at" TIMESTAMP WITH TIME ZONE, "deleted_at" TIMESTAMP WITH TIME ZONE, "youtube_id" character varying(24) NOT NULL, "handle" text, "title" text NOT NULL, "scopes" text array NOT NULL, "connected" boolean NOT NULL, CONSTRAINT "uq_youtube_channels_youtube_id" UNIQUE ("youtube_id"), CONSTRAINT "PK_ef881d4d451d4008bcdad5a7f5f" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "youtube_tokens" ("channel_id" uuid NOT NULL, "access_token" text NOT NULL, "refresh_token" text, "scopes" text array NOT NULL, "expires_in" integer, "obtained_at" TIMESTAMP WITH TIME ZONE NOT NULL, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL, CONSTRAINT "PK_8857eaee16649c8e08cb25336e6" PRIMARY KEY ("channel_id"))`,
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
    await queryRunner.query(`DROP TABLE "youtube_tokens"`);
    await queryRunner.query(`DROP TABLE "youtube_channels"`);
  }
}
