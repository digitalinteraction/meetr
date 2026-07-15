import { definePostgresMigration } from "gruber";

export default definePostgresMigration({
  async up(sql) {
    await sql`
      ALTER TABLE connections
        ADD COLUMN "event_id" INTEGER REFERENCES "events" (id)
    `;
  },
  async down(sql) {
    await sql`
      ALTER TABLE connections
        DROP COLUMN "event_id"
    `;
  },
});
