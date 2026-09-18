import { attendEventRoute } from "./attend-event.ts";
import { getEventRoute } from "./get-event.ts";
import { listEvents } from "./list-events.ts";
import { unattendEventRoute } from "./unattend-event.ts";

export const eventRoutes = [
  getEventRoute,
  attendEventRoute,
  listEvents,
  unattendEventRoute,
];
