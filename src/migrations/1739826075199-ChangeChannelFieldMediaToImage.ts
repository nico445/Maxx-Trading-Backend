import { MigrationInterface, QueryRunner } from "typeorm";

export class ChangeChannelFieldMediaToImage1739826075199 implements MigrationInterface {
    name = 'ChangeChannelFieldMediaToImage1739826075199'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`channels\` CHANGE \`media\` \`image\` json NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`channels\` CHANGE \`image\` \`media\` json NOT NULL`);
    }

}
