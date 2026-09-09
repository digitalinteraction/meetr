import { type PostgresClient, defineMigration } from "gruber";

export default defineMigration<PostgresClient>({
  async up(sql) {
    await sql.execute`
      ALTER TABLE connections
        ADD COLUMN "notes" TEXT DEFAULT NULL
    `;
  },
  async down(sql) {
    await sql.execute`
      ALTER TABLE connections
        DROP COLUMN "notes"
    `;
  },
});
