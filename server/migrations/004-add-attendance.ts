import { type PostgresClient, defineMigration } from "gruber";

export default defineMigration<PostgresClient>({
  async up(sql) {
    await sql.execute`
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
    await sql.execute`
      DROP TABLE attendance
    `;
  },
});
