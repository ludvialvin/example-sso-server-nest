import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateUserProfiles1786188931033 implements MigrationInterface {
  name = 'CreateUserProfiles1786188931033';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "user_profiles" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "user_id" uuid NOT NULL, "fullname" character varying, "phone" character varying, "gender" character varying, "birth_date" date, "address" text, "bio" text, "avatar_url" text, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_8552a1d3a3d6c1a7a4a3d3b9a5f" UNIQUE ("user_id"), CONSTRAINT "PK_5a1c2d1a5f2b1d1a1c2d3e4f5a6b" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_profiles" ADD CONSTRAINT "FK_7c5c1f1d6e2a3b4c5d6e7f8a9b0c" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "user_profiles" DROP CONSTRAINT "FK_7c5c1f1d6e2a3b4c5d6e7f8a9b0c"`,
    );
    await queryRunner.query(`DROP TABLE "user_profiles"`);
  }
}
