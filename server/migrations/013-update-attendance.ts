import { type PostgresClient, defineMigration } from "gruber";

export default defineMigration<PostgresClient>({
  async up(sql) {
    await sql.execute`
      ALTER TABLE attendance
        RENAME TO event_profiles;
    `;
  },
  async down(sql) {
    await sql.execute`
      ALTER TABLE event_profiles
        RENAME TO attendance;
    `;
  },
});
