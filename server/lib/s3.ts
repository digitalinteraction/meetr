import type * as stream from "node:stream";

export class S3 {
  client;
  bucketName;
  constructor(client: unknown, bucketName: string) {
    this.client = client;
    this.bucketName = bucketName;
  }

  async putObject(
    filename: string,
    data: stream.Readable,
    metadata?: Record<string, unknown>,
  ) {
    // ...
    throw new Error("TODO: not implemented");
  }
}
