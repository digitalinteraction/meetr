import { type PostgresClient, defineMigration } from "gruber";

export default defineMigration<PostgresClient>({
  async up(sql) {
    await sql.execute`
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
    await sql.execute`
      DROP TABLE connections
    `;
  },
});
