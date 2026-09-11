import {
  assertRequestBody,
  defineRoute,
  getRequestBody,
  HTTPError,
  Structure,
} from "gruber";
import bcrypt from "bcrypt";
import { stringifySetCookie } from "cookie";

import { sanitiseEmailAddress, useConfig, useTokens } from "../lib/mod.ts";
import { AuthRepo } from "./lib.ts";

const api = {
  request: Structure.object({
    emailAddress: Structure.string(),
    password: Structure.string(),
  }),
};

export const loginRoute = defineRoute({
  method: "POST",
  pathname: "/auth/login",
  dependencies: {
    repo: AuthRepo.use,
    tokens: useTokens,
    appConfig: useConfig,
  },
  async handler({ request, repo, tokens, appConfig }) {
    const body = assertRequestBody(api.request, await getRequestBody(request));
    body.emailAddress = sanitiseEmailAddress(body.emailAddress);

    const user = await repo.getUserByEmail(body.emailAddress);
    if (!user) throw HTTPError.unauthorized();

    const valid = await bcrypt.compare(body.password, user.password);
    if (!valid) throw HTTPError.unauthorized();

    const token = await tokens.sign("user", { userId: user.id });
    const cookie = stringifySetCookie({
      name: appConfig.auth.cookieName,
      value: token,
      maxAge: appConfig.auth.maxAge,
      path: "/",
      httpOnly: true,
    });

    return new Response("ok", {
      headers: { "Set-Cookie": cookie },
    });
  },
});
