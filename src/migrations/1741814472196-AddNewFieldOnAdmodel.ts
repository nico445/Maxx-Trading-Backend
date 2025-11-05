import { MigrationInterface, QueryRunner } from "typeorm";

export class AddNewFieldOnAdmodel1741814472196 implements MigrationInterface {
    name = 'AddNewFieldOnAdmodel1741814472196'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`ads\` DROP COLUMN \`startDate\``);
        await queryRunner.query(`ALTER TABLE \`ads\` DROP COLUMN \`endDate\``);
        await queryRunner.query(`ALTER TABLE \`ads\` ADD \`startDateTime\` datetime NOT NULL`);
        await queryRunner.query(`ALTER TABLE \`ads\` ADD \`endDateTime\` datetime NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`ads\` DROP COLUMN \`endDateTime\``);
        await queryRunner.query(`ALTER TABLE \`ads\` DROP COLUMN \`startDateTime\``);
        await queryRunner.query(`ALTER TABLE \`ads\` ADD \`endDate\` datetime NOT NULL`);
        await queryRunner.query(`ALTER TABLE \`ads\` ADD \`startDate\` datetime NOT NULL`);
    }

}
