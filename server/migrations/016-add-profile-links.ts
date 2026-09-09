import { type PostgresClient, defineMigration } from "gruber";

export default defineMigration<PostgresClient>({
  async up(sql) {
    await sql.execute`
      CREATE TABLE event_profile_links (
        "id" SERIAL PRIMARY KEY,
        "created" TIMESTAMP NOT NULL DEFAULT NOW(),
        "profile_id" INTEGER NOT NULL 
          REFERENCES "event_profiles" (id)
          ON DELETE CASCADE,
        "link_id" INTEGER NOT NULL
          REFERENCES "user_links" (id)
          ON DELETE CASCADE
      )
    `;
  },
  async down(sql) {
    await sql.execute`
      DROP TABLE event_profile_links
    `;
  },
});
