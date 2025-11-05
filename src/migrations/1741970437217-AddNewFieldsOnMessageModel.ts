import { MigrationInterface, QueryRunner } from "typeorm";

export class AddNewFieldsOnMessageModel1741970437217 implements MigrationInterface {
    name = 'AddNewFieldsOnMessageModel1741970437217'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`messages\` ADD \`status\` enum ('send', 'pending') NOT NULL DEFAULT 'send'`);
        await queryRunner.query(`ALTER TABLE \`messages\` ADD \`image\` json NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`messages\` DROP COLUMN \`image\``);
        await queryRunner.query(`ALTER TABLE \`messages\` DROP COLUMN \`status\``);
    }

}
