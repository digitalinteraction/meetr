import { defineRoute } from "gruber";
import { useTerminator } from "../lib/mod.ts";

export const healthRoute = defineRoute({
  method: "GET",
  pathname: "/healthz",
  dependencies: {
    arnie: useTerminator,
  },
  handler({ arnie }) {
    return arnie.getResponse();
  },
});
