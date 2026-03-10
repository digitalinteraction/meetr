import postgres from "postgres";
import { appConfig } from "./config.ts";
import { getPostgresMigrator, loader, type SqlDependency } from "gruber";
// ...

// Maybe should be a behind a `loader`
// export const sql = postgres(appConfig.postgres.url.toString());

export const useDatabase = loader<SqlDependency>(() => {
  return postgres(appConfig.postgres.url.toString()) as any;
});

export const directory = new URL("./migrations/", import.meta.url);

function getPostgresClient(url: URL) {
  const sql = postgres(url.toString());
  return Object.assign(sql, {
    [Symbol.asyncDispose]: async () => {
      await sql.end();
    },
  });
}

export async function runMigrations(direction: string) {
  await using sql = getPostgresClient(appConfig.postgres.url);

  const migrator = getPostgresMigrator({ sql: sql as any, directory });

  if (direction === "up") await migrator.up();
  else if (direction === "down") await migrator.down();
  else throw new Error("Unknown direction <up|down>");
}
