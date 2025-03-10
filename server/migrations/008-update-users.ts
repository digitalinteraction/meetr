import { definePostgresMigration } from "gruber";

export default definePostgresMigration({
  async up(sql) {
    await sql`
      ALTER TABLE users
        ADD COLUMN "match_token" VARCHAR(255) NOT NULL
    `;
  },
  async down(sql) {
    await sql`
      ALTER TABLE events
        DROP COLUMN "match_token"
    `;
  },
});
