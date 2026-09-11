import {
  type AbstractAuthorizationService,
  AuthorizationService,
  Cors,
  JoseTokens,
  MemoryStore,
  type PostgresClient,
  type Store,
  type TokenService,
  getTerminator,
  loader,
} from "gruber";
import * as jose from "jose";
import * as Minio from "minio";

import { appConfig } from "../config.ts";
import { getPostgresClient } from "../database.ts";

export const useTerminator = loader(() => {
  return getTerminator({
    timeout: appConfig.env === "development" ? 0 : 5_000,
  });
});

export const useStore = loader<Store>(() => {
  return new MemoryStore();
});

export const useTokens = loader<TokenService>(
  () => new JoseTokens(appConfig.jwt, jose as any),
);

export const useAuthz = loader<AbstractAuthorizationService>(() => {
  return new AuthorizationService(appConfig.auth, useTokens());
});

export const useS3 = loader<Minio.Client>(() => {
  return new Minio.Client({
    endPoint: appConfig.s3.endpoint,
    accessKey: appConfig.s3.accessKey,
    secretKey: appConfig.s3.secretKey,
  });
});

export const useDatabase = loader<PostgresClient>(() => {
  return getPostgresClient(appConfig.postgres.url);
});

export type AppConfig = typeof appConfig;
export const useConfig = loader(() => appConfig);

export const useCors = loader(() => {
  return useConfig().env === "development"
    ? new Cors({
        origins: [appConfig.client.url.origin],
        credentials: true,
      })
    : null;
});
