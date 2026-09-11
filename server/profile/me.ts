import { defineRoute } from "gruber";

export const meRoute = defineRoute({
  method: "GET",
  pathname: "/profiles/me",
  async handler() {
    // …
  },
});
