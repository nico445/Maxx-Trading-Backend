import { MigrationInterface, QueryRunner } from "typeorm";

export class AddNewFieldStatusOnAds1741800313219 implements MigrationInterface {
    name = 'AddNewFieldStatusOnAds1741800313219'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`ads\` ADD \`status\` enum ('active', 'finished', 'deleted') NOT NULL DEFAULT 'active'`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`ads\` DROP COLUMN \`status\``);
    }

}
