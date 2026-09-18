import { defineRoute, Structure } from "gruber";
import { useAuthz } from "../lib/globals.ts";
import { ProfileRepo } from "./lib.ts";
import { UserLinks } from "../database.ts";

const api = {
  // request: Structure.array(UserLinks.properties(["value", "order", "id"])),
};

export const updateLinks = defineRoute({
  method: "PUT",
  pathname: "/me/links",
  dependencies: {
    authz: useAuthz,
    repo: ProfileRepo.use,
  },
  async handler({ request, repo, authz }) {
    // ...
  },
});
