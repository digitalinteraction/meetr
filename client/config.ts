export interface AppConfig {
  SELF_URL: string;
  SERVER_URL: string;
  TRACKING_URL?: string;
  TRACKING_ID?: string;
}

type ConfiguredGlobalThis<T> = typeof globalThis & { CONFIG?: T };

function getWindowConfig<T>(defaults: T): T {
  return Object.assign(
    {},
    defaults,
    (globalThis as ConfiguredGlobalThis<T>).CONFIG,
  );
}

export const appConfig = getWindowConfig<AppConfig>({
  SELF_URL: "http://localhost:8080",
  SERVER_URL: "http://localhost:3000/",
});
