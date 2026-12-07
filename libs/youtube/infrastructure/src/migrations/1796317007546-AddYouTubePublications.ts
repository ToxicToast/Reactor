import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddYouTubePublications1796317007546 implements MigrationInterface {
  name = 'AddYouTubePublications1796317007546';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "youtube_publications" ("clip_id" uuid NOT NULL, "resume_token" text, "remote_id" text, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL, CONSTRAINT "PK_63da7061dbb633b805cf4ad9162" PRIMARY KEY ("clip_id"))`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "youtube_publications"`);
  }
}
