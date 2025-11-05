import { MigrationInterface, QueryRunner } from "typeorm";

export class AddNewFieldOnImageMessage1741971538172 implements MigrationInterface {
    name = 'AddNewFieldOnImageMessage1741971538172'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`messages\` CHANGE \`image\` \`image\` json NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`messages\` CHANGE \`image\` \`image\` json NOT NULL`);
    }

}
