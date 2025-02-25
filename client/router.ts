import {
  createRouter,
  createWebHistory,
  RouteLocation,
  RouteLocationRaw,
  RouteRecordRaw,
} from "vue-router";

import AppHome from "./views/app-home.vue";
import EventDetail from "./views/event-detail.vue";
import EventRegister from "./views/event-register.vue";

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
    ...registerRoute(),
    path: "/event/:event_slug/register",
    component: EventRegister,
    props: true,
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
export function registerRoute(slug?: string) {
  const r: RouteLocationRaw = { name: "register" };
  if (slug) r.params = { event_slug: slug };
  return r;
}

export const router = createRouter({
  history: createWebHistory(),
  routes,
});
