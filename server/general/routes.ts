import { contentRoute } from "./content.ts";
import { corsRoute } from "./cors.ts";
import { healthRoute } from "./health.ts";
import { helloRoute } from "./hello.ts";

export const generalRotues = [contentRoute, corsRoute, healthRoute, helloRoute];
