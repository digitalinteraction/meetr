import { assertRequestBody, defineRoute, HTTPError, Structure } from "gruber";
import { fileStructure, useConfig, useS3, useTokens } from "../lib/mod.ts";
import { ProfileRepo } from "./lib.ts";
import { stringifySetCookie } from "cookie";

const api = {
  request: Structure.object({
    emailAddress: Structure.string(),
    password: Structure.string(),
    name: Structure.string(),
    bio: Structure.string(),
    avatar: fileStructure(),
    pronouns: Structure.string(),
  }),
};

export const registerRoute = defineRoute({
  method: "POST",
  pathname: "/users/register",
  dependencies: {
    tokens: useTokens,
    repo: ProfileRepo.use,
    appConfig: useConfig,
  },
  async handler({ request, appConfig, tokens, repo }) {
    const insert = await assertRequestBody(api.request, request);

    const user = await repo.createUser(insert);
    if (!user) throw HTTPError.internalServerError();

    const token = await tokens.sign("user", { userId: user.id });

    return Response.json(user, {
      headers: {
        "Set-Cookie": stringifySetCookie({
          name: appConfig.auth.cookieName,
          value: token,
          path: "/",
          httpOnly: true,
          maxAge: appConfig.auth.maxAge,
        }),
      },
    });
  },
});
