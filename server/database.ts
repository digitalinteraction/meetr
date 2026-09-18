import postgres from "postgres";
import { appConfig } from "./config.ts";
import {
  getPostgresMigrator,
  loader,
  Structure,
  type SqlDependency,
} from "gruber";
import { getPostgres, type PostgresClient, Table } from "./lib/mod.ts";
import {
  type TaxonomyRecord,
  type LabelRecord,
  type UserRecord,
  type EventRecord,
  type EventLabelRecord,
  type AttendanceRecord,
  type ConnectionRecord,
} from "./types.ts";

export const useRawDatabase = loader<SqlDependency>(() => {
  return postgres(appConfig.postgres.url.toString()) as any;
});

export const useDatabase = loader<SqlDependency>(() => {
  return postgres(appConfig.postgres.url.toString()) as any;
  // return getPostgres(appConfig.postgres.url);
});

export const directory = new URL("./migrations/", import.meta.url);

function getPostgresClient(url: URL) {
  const sql = postgres(url.toString());
  return Object.assign(sql, {
    [Symbol.asyncDispose]: () => sql.end(),
  });
}

export const Taxonomies = Table.define<TaxonomyRecord>("taxonomies", {
  id: Structure.number(),
  created: Structure.date(),
  name: Structure.string(),
  icon: Structure.nullable(Structure.string()),
});

export const Labels = Table.define<LabelRecord>("labels", {
  id: Structure.number(),
  created: Structure.date(),
  name: Structure.string(),
  icon: Structure.nullable(Structure.string()),
  taxonomy_id: Structure.number(),
});

export const safeUserColumns = [
  "id",
  "created",
  "email",
  "avatar_url",
  "name",
] as const;

export const Users = Table.define<UserRecord>("users", {
  id: Structure.number(),
  created: Structure.date(),
  email: Structure.string(),
  avatar_url: Structure.nullable(Structure.string()),
  name: Structure.string(),
  role: Structure.string(),
  bio: Structure.string(),
  match_token: Structure.string(),
  password: Structure.string(),
});

export const StringQuestion = Structure.object({
  type: Structure.literal("string"),
  id: Structure.string(),
  label: Structure.string(),
  hint: Structure.optional(Structure.string()),
});
export const LabelQuestion = Structure.object({
  type: Structure.literal("label"),
  id: Structure.string(),
  label: Structure.string(),
  hint: Structure.optional(Structure.string()),

  taxonomy_id: Structure.number(),
  multiple: Structure.boolean(),
});

export const Events = Table.define<EventRecord>("events", {
  id: Structure.number(),
  created: Structure.date(),
  slug: Structure.string(),
  hero_url: Structure.string(),
  name: Structure.string(),
  location: Structure.string(),
  organiser: Structure.string(),
  content: Structure.string(),
  questions: Structure.array(Structure.union([StringQuestion, LabelQuestion])),
  metadata: Structure.any(),
  start_time: Structure.nullable(Structure.date()),
  end_time: Structure.nullable(Structure.date()),
});

export const EventLabels = Table.define<EventLabelRecord>("event_labels", {
  id: Structure.number(),
  created: Structure.date(),
  event_id: Structure.number(),
  label_id: Structure.number(),
});

export const Attendance = Table.define<AttendanceRecord>("event_labels", {
  id: Structure.number(),
  created: Structure.date(),
  event_id: Structure.number(),
  user_id: Structure.number(),
  answers: Structure.any(),
});

export const Connections = Table.define<ConnectionRecord>("event_labels", {
  id: Structure.number(),
  created: Structure.date(),
  user_id: Structure.number(),
  target_id: Structure.number(),
  kind: Structure.union([
    Structure.literal("interest"),
    Structure.literal("met"),
  ]),
  metadata: Structure.any(),
  event_id: Structure.number(),
});

export async function runMigrations(direction: string) {
  await using sql = getPostgresClient(appConfig.postgres.url);

  const migrator = getPostgresMigrator({ sql: sql as any, directory });

  if (direction === "up") await migrator.up();
  else if (direction === "down") await migrator.down();
  else throw new Error("Unknown direction <up|down>");
}
