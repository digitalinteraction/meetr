import { loader, type PostgresClient } from "gruber";
import crypto from "node:crypto";

import { useConfig, useDatabase, type AppConfig } from "../lib/mod.ts";
import { Users, type UserRecord } from "../database.ts";

export class AuthRepo {
  static use = loader(() => new AuthRepo(useDatabase(), useConfig()));

  sql;
  config;
  constructor(sql: PostgresClient, config: AppConfig) {
    this.sql = sql;
    this.config = config;
  }

  async getUserByEmail(emailAddress: string): Promise<UserRecord | null> {
    return Users.select().where`email = ${emailAddress}`.run(this.sql).first();
  }

  // TODO: is this a good practice?
  hash(value: string): string {
    return crypto
      .createHmac("sha256", this.config.auth.hashSecret)
      .update(value)
      .digest("base64url");
  }

  updatePassword(
    id: number,
    newPasswordHash: string,
  ): Promise<UserRecord | null> {
    return Users.update().where` id = ${id} `
      .set({ password: newPasswordHash })
      .returning(Users.columnNames)
      .run(this.sql)
      .first();
  }
}
