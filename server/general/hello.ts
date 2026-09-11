import { dangerouslyExpose, defineRoute } from "gruber";
import { useConfig } from "../lib/globals.ts";

export const helloRoute = defineRoute({
  method: "GET",
  pathname: "/",
  dependencies: {
    appConfig: useConfig,
  },
  handler({ appConfig }) {
    return Response.json({
      message: "ok",
      meta: dangerouslyExpose(appConfig.meta),
    });
  },
});
