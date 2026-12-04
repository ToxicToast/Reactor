import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddTikTokPublications1796390343432 implements MigrationInterface {
  name = 'AddTikTokPublications1796390343432';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "tiktok_publications" ("clip_id" uuid NOT NULL, "resume_token" text, "remote_id" text, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL, CONSTRAINT "PK_cae1512e325a916d1bdaf7f6f93" PRIMARY KEY ("clip_id"))`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "tiktok_publications"`);
  }
}
