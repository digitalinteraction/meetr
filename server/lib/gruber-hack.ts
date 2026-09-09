import fs from "node:fs/promises";
import path from "node:path";

import { loadMigration, postgresMigrations, type PostgresClient } from "gruber";

const migrationExtensions = new Set([".ts", ".js"]);

export async function loadMigrations(base: URL) {
  const defs = [...postgresMigrations];

  const matches = await fs.opendir(base);

  for await (const entry of matches) {
    if (!entry.isFile()) continue;

    if (!migrationExtensions.has(path.extname(entry.name))) continue;

    defs.push(await loadMigration<PostgresClient>(entry.name, base));
  }

  defs.sort((a, b) => a.name.localeCompare(b.name));

  return defs;
}
