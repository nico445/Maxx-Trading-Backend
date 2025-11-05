import { MigrationInterface, QueryRunner } from "typeorm";

export class AddNewAdClickModel1741992306111 implements MigrationInterface {
    name = 'AddNewAdClickModel1741992306111'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE \`ads_clicks\` (\`id\` int NOT NULL AUTO_INCREMENT, \`user\` json NOT NULL, \`createdAt\` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP, \`updatedAt\` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, \`ad_id\` int NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`ALTER TABLE \`ads_clicks\` ADD CONSTRAINT \`FK_a73f6f1c1a1d60a810cfc3dc4be\` FOREIGN KEY (\`ad_id\`) REFERENCES \`ads\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`ads_clicks\` DROP FOREIGN KEY \`FK_a73f6f1c1a1d60a810cfc3dc4be\``);
        await queryRunner.query(`DROP TABLE \`ads_clicks\``);
    }

}
