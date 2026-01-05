import { MigrationInterface, QueryRunner } from 'typeorm';

export class UpdateProfileColumn1767581338895 implements MigrationInterface {
  name = 'UpdateProfileColumn1767581338895';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "profiles" RENAME COLUMN "lastName" TO "last_name"`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "profiles" RENAME COLUMN "last_name" TO "lastName"`,
    );
  }
}
