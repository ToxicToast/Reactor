import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddClipTwitchStream1796656611895 implements MigrationInterface {
  name = 'AddClipTwitchStream1796656611895';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "clips" ADD "twitch_stream_id" character varying(64)`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_clips_twitch_stream" ON "clips"  ("twitch_stream_id") `,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "public"."idx_clips_twitch_stream"`);
    await queryRunner.query(
      `ALTER TABLE "clips" DROP COLUMN "twitch_stream_id"`,
    );
  }
}
