import { type PostgresClient, defineMigration } from "gruber";

export default defineMigration<PostgresClient>({
  async up(sql) {
    await sql.execute`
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
    await sql.execute`
      CREATE TABLE event_labels (
        "id" SERIAL PRIMARY KEY,
        "created" TIMESTAMP NOT NULL DEFAULT NOW(),
        "event_id" INTEGER NOT NULL REFERENCES "events" (id),
        "label_id" INTEGER NOT NULL REFERENCES "labels" (id)
      )
    `;
  },
  async down(sql) {
    await sql.execute`
      DROP TABLE events
    `;
    await sql.execute`
      DROP TABLE event_labels
    `;
  },
});
