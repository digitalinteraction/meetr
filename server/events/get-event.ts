import { defineRoute, HTTPError } from "gruber";
import { renderMarkdown, useAuthz } from "../lib/mod.ts";
import { EventsRepo } from "./lib.ts";

export const getEventRoute = defineRoute({
  method: "GET",
  pathname: "/events/:slug",
  dependencies: {
    repo: EventsRepo.use,
    authz: useAuthz,
  },
  async handler({ params, repo, authz, request }) {
    const auth = await authz.from(request);

    const event = await repo.getEventWithSlug(params.slug);
    if (!event) throw HTTPError.notFound();

    event.content = await renderMarkdown(event.content);

    const profiles = await repo.listAttendees(event.id);

    return Response.json({
      event,
      attendees: auth ? profiles : [],
    });
  },
});
