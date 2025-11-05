import { MigrationInterface, QueryRunner } from "typeorm";

export class AddNewStatutsOnChannelModel1741882864167 implements MigrationInterface {
    name = 'AddNewStatutsOnChannelModel1741882864167'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`channels\` DROP COLUMN \`status\``);
        await queryRunner.query(`ALTER TABLE \`channels\` ADD \`status\` enum ('active', 'eliminado') NOT NULL DEFAULT 'active'`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`channels\` DROP COLUMN \`status\``);
        await queryRunner.query(`ALTER TABLE \`channels\` ADD \`status\` tinyint NOT NULL DEFAULT '1'`);
    }

}
