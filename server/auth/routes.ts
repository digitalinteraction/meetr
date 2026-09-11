import { forgotRoute } from "./forgot.ts";
import { loginRoute } from "./login.ts";
import { logoutRoute } from "./logout.ts";
import { resetRoute } from "./reset.ts";

export const authRoutes = [loginRoute, forgotRoute, resetRoute, logoutRoute];
