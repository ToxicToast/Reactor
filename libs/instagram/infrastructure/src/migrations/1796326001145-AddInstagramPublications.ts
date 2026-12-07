import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddInstagramPublications1796326001145 implements MigrationInterface {
  name = 'AddInstagramPublications1796326001145';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "instagram_publications" ("clip_id" uuid NOT NULL, "resume_token" text, "remote_id" text, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL, CONSTRAINT "PK_0648c46cffc4331e77289448bcf" PRIMARY KEY ("clip_id"))`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "instagram_publications"`);
  }
}
