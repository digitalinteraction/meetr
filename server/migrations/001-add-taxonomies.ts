import { definePostgresMigration } from "gruber";

export default definePostgresMigration({
  async up(sql) {
    await sql`
      CREATE TABLE taxonomies (
        "id" SERIAL PRIMARY KEY,
        "created" TIMESTAMP NOT NULL DEFAULT NOW(),
        "name" VARCHAR(255) NOT NULL UNIQUE,
        "icon" VARCHAR(50) DEFAULT NULL
      )
    `;

    await sql`
      CREATE TABLE labels (
        "id" SERIAL PRIMARY KEY,
        "created" TIMESTAMP NOT NULL DEFAULT NOW(),
        "name" VARCHAR(255) NOT NULL UNIQUE,
        "taxonomy_id" INTEGER NOT NULL REFERENCES "taxonomies" (id),
        "icon" VARCHAR(50) DEFAULT NULL
      )
    `;
  },
  async down(sql) {
    await sql`
      DROP TABLE taxonomies
    `;
    await sql`
      DROP TABLE labels
    `;
  },
});
