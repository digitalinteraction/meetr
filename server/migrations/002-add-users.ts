import { definePostgresMigration } from "gruber";

export default definePostgresMigration({
  async up(sql) {
    await sql`
      CREATE TABLE users (
        "id" SERIAL PRIMARY KEY,
        "created" TIMESTAMP NOT NULL DEFAULT NOW(),
        "email" VARCHAR(255) NOT NULL UNIQUE,
        "avatar_url" VARCHAR(255) DEFAULT NULL,
        "name" VARCHAR(255) NOT NULL,
        "role" VARCHAR(255) NOT NULL,
        "bio" TEXT NOT NULL
      )
    `;
  },
  async down(sql) {
    await sql`
      DROP TABLE users
    `;
  },
});
