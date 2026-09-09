import { PostgresMigrator } from "gruber";
import { appConfig } from "./config.ts";
import { getPostgresClient } from "./database.ts";
import { loadMigrations } from "./lib/gruber-hack.ts";

export const directory = new URL("./migrations/", import.meta.url);

export async function runMigrations(
  direction: string,
  dryRun = false,
): Promise<any> {
  await using sql = getPostgresClient(appConfig.postgres.url);

  const migrator = new PostgresMigrator(
    sql,
    await loadMigrations(new URL("./migrations/", import.meta.url)),
  );

  if (direction === "ls") {
    const records = await migrator.getAppliedRecords();
    const applied = new Set(records.map((r) => r.name));

    for (const def of migrator.getDefinitions()) {
      console.log(applied.has(def.name) ? "[x]" : "[ ]", def.name);
    }
    return;
  }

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

  if (direction === "up") await migrator.up();
  else if (direction === "down") await migrator.down();
  else throw new Error("Invalid direction <up|down>");
}
