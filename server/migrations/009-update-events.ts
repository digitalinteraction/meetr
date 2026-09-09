import { type PostgresClient, defineMigration } from "gruber";

export default defineMigration<PostgresClient>({
  async up(sql) {
    await sql.execute`
      ALTER TABLE events
        ADD COLUMN "start_time" TIMESTAMP DEFAULT NULL,
        ADD COLUMN "end_time" TIMESTAMP DEFAULT NULL
    `;
  },
  async down(sql) {
    await sql.execute`
      ALTER TABLE events
        DROP COLUMN "start_time",
        DROP COLUMN "end_time"
    `;
  },
});
