import {
  assertRequestBody,
  defineRoute,
  getRequestBody,
  Structure,
  trimIndentation,
} from "gruber";

import { useConfig, useEmail, sanitiseEmailAddress } from "../lib/mod.ts";
import { AuthRepo } from "./lib.ts";

const api = {
  request: Structure.object({
    emailAddress: Structure.string(),
  }),
};

export const forgotRoute = defineRoute({
  method: "POST",
  pathname: "/auth/forgot",
  dependencies: {
    repo: AuthRepo.use,
    appConfig: useConfig,
    email: useEmail,
  },
  async handler({ request, repo, email, appConfig }) {
    const body = assertRequestBody(api.request, await getRequestBody(request));
    const emailAddress = sanitiseEmailAddress(body.emailAddress);

    const user = await repo.getUserByEmail(emailAddress);
    if (!user) return new Response("ok");

    const hash = repo.hash(user.email);
    const link = new URL("forgot", appConfig.client.url);
    link.hash = "token=" + btoa(hash);

    await email.send({
      emailAddress,
      subject: "Forgotten Password - Meetr",
      html: trimIndentation`
        <p>Here is your password-reset link. If you did not request it, please ignore this email.</p>
        <p>
          <a href="${link.toString()}">Reset my password</a>
        </p>
      `,
    });

    return new Response("ok");
  },
});
