import { type PostgresClient, defineMigration } from "gruber";

export default defineMigration<PostgresClient>({
  async up(sql) {
    await sql.execute`
      ALTER TABLE connections
        ADD COLUMN "event_id" INTEGER REFERENCES "events" (id)
    `;
  },
  async down(sql) {
    await sql.execute`
      ALTER TABLE connections
        DROP COLUMN "event_id"
    `;
  },
});
