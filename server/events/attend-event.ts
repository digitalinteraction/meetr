import { assertRequestBody, defineRoute, Structure } from "gruber";
import { useAuthz } from "../lib/globals.ts";
import { EventsRepo, getEventQuestionStructure } from "./lib.ts";

// ...

export const attendEventRoute = defineRoute({
  method: "PATCH",
  pathname: "/events/:id/attend",
  dependencies: {
    authz: useAuthz,
    repo: EventsRepo.use,
  },
  async handler({ request, repo, authz, params }) {
    const { userId } = await authz.assertUser(request, {
      scope: "user:events",
    });
    const event = await repo.assertEvent(params.id);
    const profile = await repo.getProfile(event.id, userId);
    const taxonomies = await repo.getEventTaxonomies(event);

    const struct = getEventQuestionStructure(event, taxonomies);
    const answers = await assertRequestBody(struct, request);

    return Response.json(
      profile
        ? await repo.updateProfile(profile.id, { answers })
        : await repo.createProfile(event.id, userId, { answers }),
    );
  },
});
