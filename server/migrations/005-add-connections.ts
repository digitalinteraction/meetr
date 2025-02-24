import { definePostgresMigration } from "gruber";

export default definePostgresMigration({
  async up(sql) {
    await sql`
      CREATE TABLE connections (
        "id" SERIAL PRIMARY KEY,
        "created" TIMESTAMP NOT NULL DEFAULT NOW(),
        "user_id" INTEGER NOT NULL REFERENCES "users" (id),
        "target_id" INTEGER NOT NULL REFERENCES "users" (id),
        "kind" VARCHAR(100) NOT NULL,
        "metadata" JSONB NOT NULL DEFAULT '{}'::JSONB
      )
    `;
  },
  async down(sql) {
    await sql`
      DROP TABLE connections
    `;
  },
});
