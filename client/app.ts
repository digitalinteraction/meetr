import { allCustomElements, defineCustomElements } from "@openlab/alembic";
import { createApp } from "vue";
import { RouterView } from "vue-router";

import { router } from "./router.js";
import "./styles.css";

import { appConfig } from "./config.ts";
import { _fetchTaxonomies, setupTracking } from "./lib.ts";

if (appConfig.TRACKING_ID && appConfig.TRACKING_URL) {
  setupTracking(appConfig.TRACKING_URL, appConfig.TRACKING_ID);
}

_fetchTaxonomies(); // pre-fetch taxonomies

defineCustomElements(allCustomElements);

createApp(RouterView).use(router).mount("#app");
