import { definePostgresMigration } from "gruber";

export default definePostgresMigration({
  async up(sql) {
    await sql`
      ALTER TABLE events
        ADD COLUMN "start_time" TIMESTAMP DEFAULT NULL,
        ADD COLUMN "end_time" TIMESTAMP DEFAULT NULL
    `;
  },
  async down(sql) {
    await sql`
      ALTER TABLE events
        DROP COLUMN "start_time",
        DROP COLUMN "end_time"
    `;
  },
});
