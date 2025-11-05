import { MigrationInterface, QueryRunner } from "typeorm";

export class AddNewFieldOnAdModel1741821164153 implements MigrationInterface {
    name = 'AddNewFieldOnAdModel1741821164153'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`ads\` CHANGE \`imageUrl\` \`image\` varchar(500) NULL`);
        await queryRunner.query(`ALTER TABLE \`ads\` DROP COLUMN \`image\``);
        await queryRunner.query(`ALTER TABLE \`ads\` ADD \`image\` json NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`ads\` DROP COLUMN \`image\``);
        await queryRunner.query(`ALTER TABLE \`ads\` ADD \`image\` varchar(500) NULL`);
        await queryRunner.query(`ALTER TABLE \`ads\` CHANGE \`image\` \`imageUrl\` varchar(500) NULL`);
    }

}
