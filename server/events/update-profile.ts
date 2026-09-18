import { assertRequestBody, defineRoute, HTTPError, Structure } from "gruber";
import { ProfileRepo } from "../profile/lib.ts";
import { useAuthz } from "../lib/globals.ts";
import { EventsRepo, getEventQuestionStructure } from "./lib.ts";

// Not needed?
export const __updateProfile = defineRoute({
  method: "PATCH",
  pathname: "/events/:id/profile",
  dependencies: {
    repo: EventsRepo.use,
    authz: useAuthz,
  },
  async handler({ request, params, repo, authz }) {
    const { userId } = await authz.assertUser(request);
    const event = await repo.assertEvent(params.id);

    const profile = await repo.getProfile(event.id, userId);
    if (!profile) throw HTTPError.unauthorized();

    const taxonomies = await repo.getEventTaxonomies(event);

    const struct = Structure.partial({
      answers: getEventQuestionStructure(event, taxonomies),
    });

    const patch = await assertRequestBody(struct, request);

    return Response.json(await repo.updateProfile(profile.id, patch));

    return new Response("ok");
  },
});
