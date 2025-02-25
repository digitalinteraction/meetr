import { createRouter, createWebHistory, RouteRecordRaw } from "vue-router";

import AppHome from "./views/app-home.vue";
import EventDetail from "./views/event-detail.vue";
import EventRegister from "./views/event-register.vue";

const routes: RouteRecordRaw[] = [
  {
    name: "home",
    path: "/",
    component: AppHome,
  },
  {
    name: "event",
    path: "/event/:event_id",
    component: EventDetail,
    props: true,
  },
  {
    name: "register",
    path: "/event/:event_id/register",
    component: EventRegister,
    props: true,
  },
];

export const router = createRouter({
  history: createWebHistory(),
  routes,
});
