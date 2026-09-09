import { type PostgresClient, defineMigration } from "gruber";

export default defineMigration<PostgresClient>({
  async up(sql) {
    await sql.execute`
      ALTER TABLE users
        DROP COLUMN "role",
        ADD COLUMN "pronouns" VARCHAR(255) NOT NULL DEFAULT ''
    `;
  },
  async down(sql) {
    await sql.execute`
      ALTER TABLE users
        ADD COLUMN "role" VARCHAR(255) NOT NULL DEFAULT '',
        DROP COLUMN "pronouns"
    `;
  },
});
