import { type PostgresClient, defineMigration } from "gruber";

export default defineMigration<PostgresClient>({
  async up(sql) {
    await sql.execute`
      ALTER TABLE users
        ADD COLUMN "match_token" VARCHAR(255) NOT NULL
    `;
  },
  async down(sql) {
    await sql.execute`
      ALTER TABLE events
        DROP COLUMN "match_token"
    `;
  },
});
