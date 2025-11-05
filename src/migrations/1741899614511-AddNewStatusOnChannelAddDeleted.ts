import { MigrationInterface, QueryRunner } from "typeorm";

export class AddNewStatusOnChannelAddDeleted1741899614511 implements MigrationInterface {
    name = 'AddNewStatusOnChannelAddDeleted1741899614511'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`channels\` CHANGE \`status\` \`status\` enum ('active', 'deleted') NOT NULL DEFAULT 'active'`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`channels\` CHANGE \`status\` \`status\` enum ('active', 'eliminado') NOT NULL DEFAULT 'active'`);
    }

}
