import { MigrationInterface, QueryRunner } from "typeorm";

export class AddNewAdTable1741719982786 implements MigrationInterface {
    name = 'AddNewAdTable1741719982786'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX \`IDX_3c3ab3f49a87e6ddb607f3c494\` ON \`users\``);
        await queryRunner.query(`CREATE TABLE \`ads\` (\`id\` int NOT NULL AUTO_INCREMENT, \`title\` varchar(255) NOT NULL, \`description\` text NULL, \`imageUrl\` varchar(500) NULL, \`redirectUrl\` varchar(500) NULL, \`startDate\` datetime NOT NULL, \`endDate\` datetime NOT NULL, \`views\` int UNSIGNED NOT NULL DEFAULT '0', \`clicks\` int UNSIGNED NOT NULL DEFAULT '0', \`createdAt\` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP, \`updatedAt\` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`ALTER TABLE \`channels\` ADD \`enlace\` varchar(255) NOT NULL`);
        await queryRunner.query(`ALTER TABLE \`users\` ADD UNIQUE INDEX \`IDX_97672ac88f789774dd47f7c8be\` (\`email\`)`);
        await queryRunner.query(`ALTER TABLE \`users\` CHANGE \`role\` \`role\` enum ('Admin', 'Superadmin', 'Publisher') NOT NULL DEFAULT 'Publisher'`);
        await queryRunner.query(`ALTER TABLE \`userschannels\` CHANGE \`role\` \`role\` enum ('Admin', 'Superadmin', 'Publisher') NOT NULL DEFAULT 'Publisher'`);
        await queryRunner.query(`ALTER TABLE \`userschannels\` CHANGE \`userId\` \`userId\` int NULL`);
        await queryRunner.query(`ALTER TABLE \`userschannels\` CHANGE \`channelId\` \`channelId\` int NULL`);
        await queryRunner.query(`ALTER TABLE \`userschannels\` ADD CONSTRAINT \`FK_cd9de88719e3b0aa32160619f29\` FOREIGN KEY (\`userId\`) REFERENCES \`users\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`userschannels\` ADD CONSTRAINT \`FK_84ea3a60f0f078f10d66a7e8335\` FOREIGN KEY (\`channelId\`) REFERENCES \`channels\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`userschannels\` DROP FOREIGN KEY \`FK_84ea3a60f0f078f10d66a7e8335\``);
        await queryRunner.query(`ALTER TABLE \`userschannels\` DROP FOREIGN KEY \`FK_cd9de88719e3b0aa32160619f29\``);
        await queryRunner.query(`ALTER TABLE \`userschannels\` CHANGE \`channelId\` \`channelId\` int NOT NULL`);
        await queryRunner.query(`ALTER TABLE \`userschannels\` CHANGE \`userId\` \`userId\` int NOT NULL`);
        await queryRunner.query(`ALTER TABLE \`userschannels\` CHANGE \`role\` \`role\` enum ('User', 'Superadmin') NOT NULL DEFAULT 'User'`);
        await queryRunner.query(`ALTER TABLE \`users\` CHANGE \`role\` \`role\` enum ('Publisher', 'Admin') NOT NULL DEFAULT 'Publisher'`);
        await queryRunner.query(`ALTER TABLE \`users\` DROP INDEX \`IDX_97672ac88f789774dd47f7c8be\``);
        await queryRunner.query(`ALTER TABLE \`channels\` DROP COLUMN \`enlace\``);
        await queryRunner.query(`DROP TABLE \`ads\``);
        await queryRunner.query(`CREATE UNIQUE INDEX \`IDX_3c3ab3f49a87e6ddb607f3c494\` ON \`users\` (\`email\`)`);
    }

}
