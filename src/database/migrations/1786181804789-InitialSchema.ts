import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSchema1786181804789 implements MigrationInterface {
  name = 'InitialSchema1786181804789';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "users_group" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying NOT NULL, "description" text, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_337df7ab57beecc0b571cf0b020" UNIQUE ("name"), CONSTRAINT "PK_b8d62b3714f81341caa13ab0ff0" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "users" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "email" character varying NOT NULL, "password_hash" character varying NOT NULL, "name" character varying, "role" character varying NOT NULL DEFAULT 'user', "user_group_id" uuid, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_97672ac88f789774dd47f7c8be3" UNIQUE ("email"), CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "login_logs" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "user_id" uuid NOT NULL, "email" character varying NOT NULL, "ip" character varying(45), "user_agent" text, "logged_in_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_15f7b02ad55d5ba905b2962ebab" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_e2dffa109d0d3dbd94a0a51669" ON "login_logs"  ("user_id") `,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ADD CONSTRAINT "FK_c4ddb11f1661cb6507b3557fbd3" FOREIGN KEY ("user_group_id") REFERENCES "users_group"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "users" DROP CONSTRAINT "FK_c4ddb11f1661cb6507b3557fbd3"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_e2dffa109d0d3dbd94a0a51669"`,
    );
    await queryRunner.query(`DROP TABLE "login_logs"`);
    await queryRunner.query(`DROP TABLE "users"`);
    await queryRunner.query(`DROP TABLE "users_group"`);
  }
}
