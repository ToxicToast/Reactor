import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddPostCaption1796204694502 implements MigrationInterface {
  name = 'AddPostCaption1796204694502';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "posts" ADD "caption" text`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "posts" DROP COLUMN "caption"`);
  }
}
