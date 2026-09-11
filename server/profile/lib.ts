import bcrypt from "bcrypt";
import { loader, type PostgresClient } from "gruber";
import sharp from "sharp";
import stream from "node:stream";
import { ReadableStream } from "node:stream/web";

import { safeUserColumns, Users } from "../database.ts";
import {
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
    () => new ProfileRepo(useDatabase(), useS3(), useConfig()),
  );

  sql;
  s3;
  appConfig;
  constructor(sql: PostgresClient, s3: S3, appConfig: AppConfig) {
    this.sql = sql;
    this.s3 = s3;
    this.appConfig = appConfig;
  }

  async createUser(init: UserInit) {
    await using trx = await this.sql.transaction();

    const insert = {
      name: init.name,
      bio: init.bio,
      emailAddress: init.emailAddress,
      pronouns: init.pronouns,
      password: await bcrypt.hash(init.password, this.appConfig.bcrypt.rounds),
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
}
