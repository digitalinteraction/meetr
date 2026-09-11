import { defineRoute, HTTPError } from "gruber";
import { useCors } from "../lib/mod.ts";

export const corsRoute = defineRoute({
  method: "OPTIONS",
  pathname: "*",
  dependencies: {
    cors: useCors,
  },
  handler({ cors, request }) {
    if (!cors) throw HTTPError.notFound();
    return cors.apply(request, new Response(undefined));
  },
});
