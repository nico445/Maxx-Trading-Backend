import { MigrationInterface, QueryRunner } from "typeorm";

export class AddNewTable1739826009449 implements MigrationInterface {
    name = 'AddNewTable1739826009449'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE \`userschannels\` (\`id\` int NOT NULL AUTO_INCREMENT, \`userId\` int NOT NULL, \`channelId\` int NOT NULL, \`role\` enum ('User', 'Superadmin') NOT NULL DEFAULT 'User', PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`channels\` (\`id\` int NOT NULL AUTO_INCREMENT, \`name\` varchar(255) NOT NULL, \`description\` varchar(255) NOT NULL, \`media\` json NOT NULL, \`status\` tinyint NOT NULL DEFAULT 1, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE \`channels\``);
        await queryRunner.query(`DROP TABLE \`userschannels\``);
    }

}
