import { MigrationInterface, QueryRunner } from "typeorm";

export class AddNewIntermediateTablesForMessages1741913804680 implements MigrationInterface {
    name = 'AddNewIntermediateTablesForMessages1741913804680'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE \`messages\` (\`id\` int NOT NULL AUTO_INCREMENT, \`content\` text NOT NULL, \`timestamp\` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, \`scheduledAt\` timestamp NULL, \`channel_id\` int NULL, \`user_id\` int NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`message_views\` (\`id\` int NOT NULL AUTO_INCREMENT, \`viewedAt\` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP, \`message_id\` int NULL, \`user_id\` int NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`message_reactions\` (\`id\` int NOT NULL AUTO_INCREMENT, \`reaction\` varchar(20) NOT NULL, \`reactedAt\` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP, \`message_id\` int NULL, \`user_id\` int NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`ALTER TABLE \`messages\` ADD CONSTRAINT \`FK_86b9109b155eb70c0a2ca3b4b6d\` FOREIGN KEY (\`channel_id\`) REFERENCES \`channels\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`messages\` ADD CONSTRAINT \`FK_830a3c1d92614d1495418c46736\` FOREIGN KEY (\`user_id\`) REFERENCES \`users\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`message_views\` ADD CONSTRAINT \`FK_26e4d89c5e36387d672f0d12d1d\` FOREIGN KEY (\`message_id\`) REFERENCES \`messages\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`message_views\` ADD CONSTRAINT \`FK_10937c66131304aa60e078d3943\` FOREIGN KEY (\`user_id\`) REFERENCES \`users\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`message_reactions\` ADD CONSTRAINT \`FK_ce61e365d81a9dfc15cd36513b0\` FOREIGN KEY (\`message_id\`) REFERENCES \`messages\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`message_reactions\` ADD CONSTRAINT \`FK_b6d3eda2f99b64016d6a4cf112f\` FOREIGN KEY (\`user_id\`) REFERENCES \`users\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`message_reactions\` DROP FOREIGN KEY \`FK_b6d3eda2f99b64016d6a4cf112f\``);
        await queryRunner.query(`ALTER TABLE \`message_reactions\` DROP FOREIGN KEY \`FK_ce61e365d81a9dfc15cd36513b0\``);
        await queryRunner.query(`ALTER TABLE \`message_views\` DROP FOREIGN KEY \`FK_10937c66131304aa60e078d3943\``);
        await queryRunner.query(`ALTER TABLE \`message_views\` DROP FOREIGN KEY \`FK_26e4d89c5e36387d672f0d12d1d\``);
        await queryRunner.query(`ALTER TABLE \`messages\` DROP FOREIGN KEY \`FK_830a3c1d92614d1495418c46736\``);
        await queryRunner.query(`ALTER TABLE \`messages\` DROP FOREIGN KEY \`FK_86b9109b155eb70c0a2ca3b4b6d\``);
        await queryRunner.query(`DROP TABLE \`message_reactions\``);
        await queryRunner.query(`DROP TABLE \`message_views\``);
        await queryRunner.query(`DROP TABLE \`messages\``);
    }

}
