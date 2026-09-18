import bcrypt from "bcrypt";
import {
  loader,
  useRandom,
  type PostgresClient,
  type RandomService,
} from "gruber";
import stream from "node:stream";
import { ReadableStream } from "node:stream/web";
import sharp from "sharp";

import { safeUserColumns, UserLinks, Users } from "../database.ts";
import {
  sanitiseEmailAddress,
  useConfig,
  useDatabase,
  useS3,
  type AppConfig,
  type S3,
} from "../lib/mod.ts";

export interface UserInit {
  name: string;
  emailAddress: string;
  password: string;
  bio: string;
  avatar: File;
  pronouns: string;
}

export class ProfileRepo {
  static use = loader(
    () => new ProfileRepo(useDatabase(), useS3(), useConfig(), useRandom()),
  );

  sql;
  s3;
  appConfig;
  random;
  constructor(
    sql: PostgresClient,
    s3: S3,
    appConfig: AppConfig,
    random: RandomService,
  ) {
    this.sql = sql;
    this.s3 = s3;
    this.appConfig = appConfig;
    this.random = random;
  }

  async createUser(init: UserInit) {
    await using trx = await this.sql.transaction();

    const insert = {
      name: init.name,
      bio: init.bio,
      emailAddress: sanitiseEmailAddress(init.emailAddress),
      pronouns: init.pronouns,
      passwoard: await bcrypt.hash(init.password, this.appConfig.bcrypt.rounds),
      match_token: await this.getMatchToken(),
    };

    const record = await Users.insert()
      .values(insert)
      .returning([...safeUserColumns])
      .run(trx)
      .first();

    if (!record) throw new Error("failed to create");

    const resizer = sharp().resize(512).toFormat("webp").rotate();
    const readable = stream.Readable.fromWeb(
      init.avatar.stream() as ReadableStream,
    ).pipe(resizer);

    const filename = `avatars/${record.id}.webp`;

    await this.s3.putObject(filename, readable, { "x-amz-acl": "public-read" });

    record.avatar_url = new URL(filename, this.appConfig.s3.cdnUrl).toString();

    await Users.update().where` id = ${record.id} `
      .set({ avatar_url: filename })
      .run(trx);

    return record;
  }

  listLinks(userId: number) {
    return UserLinks.select().where` user_id = ${userId} `
      .orderBy("order", "ASC")
      .run(this.sql);
  }

  randomMatchToken(length: number) {
    const characters =
      "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    let output = "";
    for (let i = 0; i < length; i++) {
      output += characters[this.random.number(0, characters.length)];
    }
    return output;
  }

  async getMatchToken() {
    const records = await this.sql.execute<{ token: string }>`
    SELECT match_token as token FROM users
  `;
    const set = new Set(records.map((r) => r.token));

    for (let i = 0; i < 100; i++) {
      const token = this.randomMatchToken(8);
      if (!set.has(token)) return token;
    }
    throw new Error("Failed to randomly generate token");
  }
}
