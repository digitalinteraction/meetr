import { type PostgresClient, defineMigration } from "gruber";

export default defineMigration<PostgresClient>({
  async up(sql) {
    await sql.execute`
      CREATE TABLE taxonomies (
        "id" SERIAL PRIMARY KEY,
        "created" TIMESTAMP NOT NULL DEFAULT NOW(),
        "name" VARCHAR(255) NOT NULL UNIQUE,
        "icon" VARCHAR(50) DEFAULT NULL
      )
    `;

    await sql.execute`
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
    await sql.execute`
      DROP TABLE taxonomies
    `;
    await sql.execute`
      DROP TABLE labels
    `;
  },
});
