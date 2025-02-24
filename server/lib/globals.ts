import {
  AbstractAuthenticationService,
  AbstractAuthorizationService,
  AuthenticationService,
  AuthorizationService,
  TokenService,
  JoseTokens,
  MemoryStore,
  Store,
  getTerminator,
  loader,
  useRandom,
} from "gruber";
import * as jose from "jose";
import * as Minio from "minio";

import { appConfig } from "../config.js";

export const terminator = getTerminator({
  timeout: appConfig.env === "development" ? 0 : 5_000,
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

export const useAuthn = loader<AbstractAuthenticationService>(() => {
  return new AuthenticationService(
    {
      allowedHosts: () => [appConfig.server.url],
      cookieName: appConfig.auth.cookieName,
      sessionDuration: 30 * 24 * 60 * 60 * 1_000, // 30 days
      loginDuration: 15 * 60 * 1_000, // 15 minutes
    },
    useStore(),
    useRandom(),
    useTokens(),
  );
});

export const useS3 = loader<Minio.Client>(() => {
  return new Minio.Client({
    endPoint: appConfig.s3.endpoint,
    accessKey: appConfig.s3.accessKey,
    secretKey: appConfig.s3.secretKey,
  });
});
