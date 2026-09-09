import process from "node:process";

import yargs from "yargs";
import { hideBin } from "yargs/helpers";
import { outputConfig } from "./config.ts";
import { runServer } from "./server.ts";
import { runMigrations } from "./migrate.ts";
import { useTokens } from "./lib/mod.ts";
import { echoCommand } from "./hack.ts";

const cli = yargs(hideBin(process.argv))
  .demandCommand(1, "A command is required")
  .recommendCommands()
  .help();

cli.command(
  "config",
  "Output config and usage",
  (yargs) => yargs,
  () => outputConfig(),
);

cli.command(
  "serve",
  "Run the HTTP server",
  (yargs) =>
    yargs
      .option("port", { type: "number", default: 3000 })
      .option("migrate", { type: "boolean", default: false }),
  (args) => runServer(args),
);

cli.command(
  "migrate <direction>",
  "Run database migrations",
  (yargs) =>
    yargs
      .positional("direction", {
        type: "string",
        choices: ["up", "down", "ls"],
        demandOption: true,
      })
      .option("dryRun", {
        type: "boolean",
        default: false,
      }),
  (args) => runMigrations(args.direction, args.dryRun),
);

cli.command(
  "token <user_id>",
  "Generate a token for development",
  (yargs) =>
    yargs.positional("user_id", { type: "number", demandOption: true }),
  async (args) => {
    console.log(await useTokens().sign("admin", { userId: args.user_id }));
  },
);

cli.command(
  "hack echo",
  "Run experimental echo server",
  (yargs) => yargs,
  (args) => echoCommand(),
);

cli.parse();
