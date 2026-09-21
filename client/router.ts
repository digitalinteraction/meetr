import {
  createRouter,
  createWebHistory,
  type RouteLocationRaw,
  type RouteRecordRaw,
} from "vue-router";

import AppHome from "./views/app-home.vue";
import EventDetail from "./views/event-detail.vue";
import EventMatch from "./views/event-match.vue";
import EventProfile from "./views/event-profile.vue";
import EventRegister from "./views/event-register.vue";
import ForgottenPassword from "./views/forgotten-password.vue";
import LogIn from "./views/log-in.vue";
import Register from "./views/register.vue";

const routes: RouteRecordRaw[] = [
  {
    ...homeRoute(),
    path: "/",
    component: AppHome,
  },
  {
    ...eventRoute(),
    path: "/event/:event_slug",
    component: EventDetail,
    props: true,
  },
  {
    name: "profile",
    path: "/event/:event_slug/profile/:user_id",
    component: EventProfile,
    props: true,
  },
  {
    ...registerRoute(),
    path: "/register",
    component: Register,
  },
  {
    name: "login",
    path: "/login",
    component: LogIn,
  },
  {
    name: "forgot",
    path: "/forgot",
    component: ForgottenPassword,
  },
  {
    name: "match",
    path: "/event/:event_slug/match/:user_id?",
    props: true,
    component: EventMatch,
  },
  {
    name: "dash",
    path: "/event/:event_slug/dash",
    props: true,
    component: () => import("./views/event-dash.vue"),
  },
];

export function homeRoute() {
  return { name: "home" };
}
export function eventRoute(slug?: string) {
  const r: RouteLocationRaw = { name: "event" };
  if (slug) r.params = { event_slug: slug };
  return r;
}
export function registerRoute(event?: string | null) {
  const r: RouteLocationRaw = { name: "register" };
  if (event) r.query = { event: event };
  return r;
}
export function loginRoute(event?: string | null) {
  const r: RouteLocationRaw = { name: "login" };
  if (event) r.query = { event: event };
  return r;
}

export const router = createRouter({
  history: createWebHistory(),
  routes,
});
