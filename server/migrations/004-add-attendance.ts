import { definePostgresMigration } from "gruber";

export default definePostgresMigration({
  async up(sql) {
    await sql`
      CREATE TABLE attendance (
        "id" SERIAL PRIMARY KEY,
        "created" TIMESTAMP NOT NULL DEFAULT NOW(),
        "user_id" INTEGER NOT NULL REFERENCES "users" (id),
        "event_id" INTEGER NOT NULL REFERENCES "events" (id),
        "answers" JSONB NOT NULL DEFAULT '{}'::JSONB
      )
    `;
  },
  async down(sql) {
    await sql`
      DROP TABLE attendance
    `;
  },
});
