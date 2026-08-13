import {
  loader,
  PostgresJsClient,
  Structure,
  Table,
  type PostgresClient,
} from "gruber";
import postgres from "postgres";
import { appConfig } from "./config.ts";
import { loadMigrations, PostgresMigrator } from "./lib/mod.ts";
import {
  type AttendanceRecord,
  type ConnectionRecord,
  type EventLabelRecord,
  type EventRecord,
  type LabelRecord,
  type TaxonomyRecord,
  type UserRecord,
} from "./types.ts";

function getPostgresClient(url: URL) {
  const sql = postgres(url.toString());
  return new PostgresJsClient(sql as any);
}

export const useDatabase = loader<PostgresClient>(() => {
  return getPostgresClient(appConfig.postgres.url);
});

export const directory = new URL("./migrations/", import.meta.url);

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

export async function runMigrations(
  direction: string,
  dryRun = false,
): Promise<any> {
  await using sql = getPostgresClient(appConfig.postgres.url);

  const migrator = new PostgresMigrator(
    sql,
    await loadMigrations(new URL("./migrations/", import.meta.url)),
  );

  if (dryRun) {
    const applied = await migrator.getAppliedRecords();

    const todo =
      direction === "down"
        ? migrator.findReversions(applied)
        : migrator.findPending(applied);

    if (todo.length > 0) {
      console.log("todo");
      for (const r of todo) console.log(" -", r.name);
    } else {
      console.log("nothing todo");
    }

    return;
  }

  if (direction === "up") return migrator.up();
  if (direction === "down") return migrator.down();

  throw new Error("Invalid direction <up|down>");
}
