import { type PostgresClient, defineMigration } from "gruber";

export default defineMigration<PostgresClient>({
  async up(sql) {
    await sql.execute`
      ALTER TABLE events
        ADD COLUMN "metadata" JSONB NOT NULL DEFAULT '{}'::JSONB
    `;
  },
  async down(sql) {
    await sql.execute`
      ALTER TABLE events
        DROP COLUMN "metadata"
    `;
  },
});
