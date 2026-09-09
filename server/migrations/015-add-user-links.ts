import { type PostgresClient, defineMigration } from "gruber";

export default defineMigration<PostgresClient>({
  async up(sql) {
    await sql.execute`
      CREATE TABLE user_links (
        "id" SERIAL PRIMARY KEY,
        "created" TIMESTAMP NOT NULL DEFAULT NOW(),
        "value" TEXT NOT NULL,
        "order" INTEGER NOT NULL,
        "user_id" INTEGER NOT NULL 
          REFERENCES "users" (id)
          ON DELETE CASCADE
      )
    `;
  },
  async down(sql) {
    await sql.execute`
      DROP TABLE user_links
    `;
  },
});

// "taxonomy_id" INTEGER NOT NULL REFERENCES "taxonomies" (id),
