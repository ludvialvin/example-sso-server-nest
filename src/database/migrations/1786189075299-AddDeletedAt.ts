import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddDeletedAt1786189075299 implements MigrationInterface {
  name = 'AddDeletedAt1786189075299';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "users_group" ADD "deleted_at" TIMESTAMP`,
    );
    await queryRunner.query(`ALTER TABLE "users" ADD "deleted_at" TIMESTAMP`);
    await queryRunner.query(
      `ALTER TABLE "user_profiles" ADD "deleted_at" TIMESTAMP`,
    );
    await queryRunner.query(`ALTER TABLE "login_logs" ADD "deleted_at" TIMESTAMP`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "login_logs" DROP COLUMN "deleted_at"`);
    await queryRunner.query(
      `ALTER TABLE "user_profiles" DROP COLUMN "deleted_at"`,
    );
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "deleted_at"`);
    await queryRunner.query(`ALTER TABLE "users_group" DROP COLUMN "deleted_at"`);
  }
}
