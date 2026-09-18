import { defineRoute } from "gruber";
import { useAuthz } from "../lib/globals.ts";
import { EventsRepo } from "./lib.ts";

export const unattendEventRoute = defineRoute({
  method: "DELETE",
  pathname: "/events/:id/attend",
  dependencies: {
    authz: useAuthz,
    repo: EventsRepo.use,
  },
  async handler({ request, repo, params, authz }) {
    const { userId } = await authz.assertUser(request, {
      scope: "user:events",
    });
    const event = await repo.assertEvent(params.id);

    await repo.deleteProfile(event.id, userId);

    return new Response("ok");
  },
});
