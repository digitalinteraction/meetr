import {
  assertRequestBody,
  defineRoute,
  getRequestBody,
  HTTPError,
  Structure,
} from "gruber";
import bcrypt from "bcrypt";

import { sanitiseEmailAddress, useConfig, useEmail } from "../lib/mod.ts";
import { AuthRepo } from "./lib.ts";

const api = {
  request: Structure.object({
    emailAddress: Structure.string(),
    password: Structure.string(),
    token: Structure.string(),
  }),
};

export const resetRoute = defineRoute({
  method: "POST",
  pathname: "/auth/reset",
  dependencies: {
    repo: AuthRepo.use,

    appConfig: useConfig,
    email: useEmail,
  },
  async handler({ request, repo, email, appConfig }) {
    const body = assertRequestBody(api.request, await getRequestBody(request));
    const emailAddress = sanitiseEmailAddress(body.emailAddress);

    const user = await repo.getUserByEmail(emailAddress);
    if (!user) throw HTTPError.unauthorized();

    const valid = await bcrypt.compare(user.email, body.token);
    if (!valid) throw HTTPError.unauthorized();

    const newPassword = await bcrypt.hash(
      body.password,
      appConfig.bcrypt.rounds,
    );

    await repo.updatePassword(user.id, newPassword);

    return new Response("ok");
  },
});
