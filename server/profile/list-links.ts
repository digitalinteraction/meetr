import { defineRoute } from "gruber";
import { useAuthz } from "../lib/mod.ts";
import { ProfileRepo } from "./lib.ts";

export const listLinks = defineRoute({
  method: "GET",
  pathname: "/me/links",
  dependencies: {
    authz: useAuthz,
    repo: ProfileRepo.use,
  },
  async handler({ request, authz, repo }) {
    const { userId } = await authz.assertUser(request, { scope: "user" });

    return Response.json(await repo.listLinks(userId));
  },
});
