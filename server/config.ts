import { getConfiguration } from "gruber";
import fs from "node:fs";
import process from "node:process";

const pkg = JSON.parse(
  fs.readFileSync(new URL("../package.json", import.meta.url), "utf8"),
);

const config = getConfiguration();

const AppConfig = config.object({
  env: config.string({
    variable: "NODE_ENV",
    fallback: "development",
  }),
  meta: config.object({
    name: config.string({ variable: "APP_NAME", fallback: pkg.name }),
    version: config.string({ variable: "APP_VERSION", fallback: pkg.version }),
  }),
  server: config.object({
    port: config.number({
      variable: "APP_PORT",
      fallback: 3000,
      flag: "--port",
    }),
    hostname: config.string({
      variable: "APP_HOSTNAME",
      fallback: "127.0.0.1",
      flag: "--host",
    }),
    url: config.url({
      variable: "SELF_URL",
      fallback: "http://localhost:3000",
    }),
  }),
  client: config.object({
    url: config.url({
      variable: "SELF_URL",
      fallback: "http://localhost:8080",
    }),
    dashboardToken: config.string({
      variable: "DASHBOARD_TOKEN",
      fallback: "not_secret",
    }),
  }),
  postgres: config.object({
    url: config.url({
      variable: "DATABASE_URL",
      fallback: "postgres://user:secret@127.0.0.1:5432/user",
    }),
  }),
  email: config.object({
    apiKey: config.string({ variable: "EMAIL_API_TOKEN", fallback: "" }),
    fromAddress: config.string({
      variable: "EMAIL_FROM_ADDRESS",
      fallback: "noreply@openlab.dev",
    }),
  }),
  redis: config.object({
    url: config.url({
      variable: "REDIS_URL",
      fallback: "redis://127.0.0.1:6379",
    }),
    prefix: config.string({ variable: "REDIS_PREFIX", fallback: "" }),
  }),
  jwt: config.object({
    secret: config.string({
      variable: "JWT_SECRET",
      fallback: "not_secret",
    }),
    issuer: config.string({
      variable: "JWT_ISSUER",
      fallback: "meetr",
    }),
    audience: config.string({
      variable: "JWT_AUDIENCE",
      fallback: "meetr",
    }),
  }),
  auth: config.object({
    cookieName: config.string({
      variable: "AUTH_COOKIE",
      fallback: "meetr_session",
    }),
    maxAge: config.number({
      variable: "AUTH_MAX_AGE",
      fallback: 30 * 24 * 60 * 60, // 30 days in seconds
    }),
    hashSecret: config.string({
      variable: "AUTH_HASH_SECRET",
      fallback: "not_secret",
    }),
  }),
  content: config.object({
    directory: config.url({
      variable: "CONTENT_DIRECTORY",
      fallback: new URL("./content/", import.meta.url),
    }),
  }),
  s3: config.object({
    endpoint: config.string({
      variable: "S3_ENDPOINT",
      fallback: "ams3.digitaloceanspaces.com",
    }),
    accessKey: config.string({ variable: "S3_ACCESS_KEY", fallback: "" }),
    secretKey: config.string({ variable: "S3_SECRET_KEY", fallback: "" }),
    bucketName: config.string({ variable: "S3_BUCKET_NAME", fallback: "" }),
    cdnUrl: config.string({ variable: "S3_CDN_URL", fallback: "" }),
  }),

  bcrypt: config.object({
    rounds: config.number({ variable: "BCRYPT_ROUNDS", fallback: 10 }),
  }),
});

export async function loadConfig(path: string | URL) {
  if (fs.existsSync(".env")) process.loadEnvFile(".env");

  const value = await config.load(path, AppConfig);

  if (value.env !== "development") {
    if (value.client.dashboardToken === "not_secret") {
      throw new Error("client.dashboardToken not set");
    }
    if (value.jwt.secret === "not_secret") {
      throw new Error("jwt.secret not set");
    }
    if (value.auth.hashSecret === "not_secret") {
      throw new Error("auth.hashSecret not set");
    }
  }

  return value;
}

export function outputConfig() {
  console.info(config.getUsage(AppConfig, appConfig));
}

export const appConfig = await loadConfig(
  new URL("./app-config.json", import.meta.url),
);
