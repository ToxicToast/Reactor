import type { MigrationInterface, QueryRunner } from 'typeorm';

/** Die Webhooks gehören jetzt dem webhook-service; TypeORM löscht verwaiste Tabellen nie von selbst. */
export class DropWebhookTables1796672403212 implements MigrationInterface {
  name = 'DropWebhookTables1796672403212';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP INDEX IF EXISTS "public"."idx_webhook_deliveries_webhook"`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "public"."idx_webhook_deliveries_due"`,
    );
    await queryRunner.query(`DROP TABLE IF EXISTS "webhook_deliveries"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "webhooks"`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "webhooks" ("id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL, "updated_at" TIMESTAMP WITH TIME ZONE, "deleted_at" TIMESTAMP WITH TIME ZONE, "url" text NOT NULL, "events" text array NOT NULL, "description" character varying(200), "active" boolean NOT NULL, "format" character varying(20) NOT NULL, "secret" text NOT NULL, CONSTRAINT "PK_9e8795cfc899ab7bdaa831e8527" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "webhook_deliveries" ("id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL, "updated_at" TIMESTAMP WITH TIME ZONE, "deleted_at" TIMESTAMP WITH TIME ZONE, "webhook_id" uuid NOT NULL, "event_id" character varying(64) NOT NULL, "event_key" character varying(200) NOT NULL, "occurred_at" TIMESTAMP WITH TIME ZONE NOT NULL, "payload" jsonb NOT NULL, "status" character varying(20) NOT NULL, "attempts" integer NOT NULL, "last_status_code" integer, "last_error" character varying(500), "next_attempt_at" TIMESTAMP WITH TIME ZONE, "delivered_at" TIMESTAMP WITH TIME ZONE, CONSTRAINT "uq_webhook_deliveries_webhook_event" UNIQUE ("webhook_id", "event_id"), CONSTRAINT "PK_535dd409947fb6d8fc6dfc0112a" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_webhook_deliveries_due" ON "webhook_deliveries"  ("next_attempt_at") WHERE status = 'pending'`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_webhook_deliveries_webhook" ON "webhook_deliveries"  ("webhook_id", "created_at") `,
    );
  }
}
