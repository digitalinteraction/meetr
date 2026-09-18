import { defineRoute, Structure } from "gruber";
import { Users } from "../database.ts";

export const updateUserRotue = defineRoute({
  method: "PATCH",
  pathname: "/users/me",
  dependencies: {},
  async handler() {
    // ...
  },
});
