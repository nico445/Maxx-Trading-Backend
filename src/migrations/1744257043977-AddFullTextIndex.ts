import { MigrationInterface, QueryRunner } from "typeorm";

export class AddFullTextIndex1744257043977 implements MigrationInterface {
    name = 'AddFullTextIndex1744257043977'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE FULLTEXT INDEX \`IDX_MESSAGES_CONTENT_FULLTEXT\` ON \`messages\` (\`content\`)`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX \`IDX_MESSAGES_CONTENT_FULLTEXT\` ON \`messages\``);
    }

}
