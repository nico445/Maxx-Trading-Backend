import { MigrationInterface, QueryRunner } from "typeorm";

export class AddNewFieldOnAdmodel1741815063296 implements MigrationInterface {
    name = 'AddNewFieldOnAdmodel1741815063296'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE \`ads\` (\`id\` int NOT NULL AUTO_INCREMENT, \`title\` varchar(255) NOT NULL, \`description\` text NULL, \`imageUrl\` varchar(500) NULL, \`redirectUrl\` varchar(500) NULL, \`startDateTime\` datetime NOT NULL, \`endDateTime\` datetime NOT NULL, \`views\` int UNSIGNED NOT NULL DEFAULT '0', \`clicks\` int UNSIGNED NOT NULL DEFAULT '0', \`createdAt\` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP, \`updatedAt\` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, \`status\` enum ('active', 'finished', 'deleted') NOT NULL DEFAULT 'active', PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE \`ads\``);
    }

}
