import { definePostgresMigration } from "gruber";

export default definePostgresMigration({
  async up(sql) {
    await sql`
      ALTER TABLE events
        ADD COLUMN "metadata" JSONB NOT NULL DEFAULT '{}'::JSONB
    `;
  },
  async down(sql) {
    await sql`
      ALTER TABLE events
        DROP COLUMN "metadata"
    `;
  },
});
