import { type PostgresClient, defineMigration } from "gruber";

export default defineMigration<PostgresClient>({
  async up(sql) {
    await sql.execute`
      ALTER TABLE events
        DROP COLUMN "hero_url"
    `;
  },
  async down(sql) {
    await sql.execute`
      ALTER TABLE users
        ADD COLUMN "hero_url" VARCHAR(255) DEFAULT NULL
    `;
  },
});
