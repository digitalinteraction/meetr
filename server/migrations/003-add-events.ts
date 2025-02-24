import { definePostgresMigration } from "gruber";

export default definePostgresMigration({
  async up(sql) {
    await sql`
      CREATE TABLE events (
        "id" SERIAL PRIMARY KEY,
        "created" TIMESTAMP NOT NULL DEFAULT NOW(),
        "slug" VARCHAR(255) NOT NULL UNIQUE,
        "hero_url" VARCHAR(255) DEFAULT NULL,
        "name" VARCHAR(255) NOT NULL,
        "location" VARCHAR(255) NOT NULL,
        "organiser" VARCHAR(255) NOT NULL,
        "content" TEXT NOT NULL,
        "questions" JSONB NOT NULL DEFAULT '{}'::JSONB
      )
    `;
    await sql`
      CREATE TABLE event_labels (
        "id" SERIAL PRIMARY KEY,
        "created" TIMESTAMP NOT NULL DEFAULT NOW(),
        "event_id" INTEGER NOT NULL REFERENCES "events" (id),
        "label_id" INTEGER NOT NULL REFERENCES "labels" (id)
      )
    `;
  },
  async down(sql) {
    await sql`
      DROP TABLE events
    `;
    await sql`
      DROP TABLE event_labels
    `;
  },
});
