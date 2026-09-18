import { defineRoute } from "gruber";
import { useAuthz } from "../lib/globals.ts";
import { EventsRepo } from "./lib.ts";

export const listEvents = defineRoute({
  method: "GET",
  pathname: "/events",
  dependencies: {
    authz: useAuthz,
    repo: EventsRepo.use,
  },
  async handler({ repo, request, authz }) {
    const { userId } = await authz.assertUser(request, { scope: "user" });
    return Response.json(await repo.listEventAndProfiles(userId));
  },
});
