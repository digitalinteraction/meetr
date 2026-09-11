import { defineRoute } from "gruber";
import { useConfig, useEmail, useTokens } from "../lib/mod.ts";
import { AuthRepo } from "./lib.ts";
import { stringifySetCookie } from "cookie";

// TODO: needs testing
export const logoutRoute = defineRoute({
  method: "POST",
  pathname: "/auth/reset",
  dependencies: {
    appConfig: useConfig,
  },
  async handler({ appConfig }) {
    const cookie = stringifySetCookie({
      name: appConfig.auth.cookieName,
      expires: new Date(0),
      value: "",
      httpOnly: false,
    });
    return new Response("ok", {
      headers: {
        "Set-Cookie": cookie,
      },
    });
  },
});
