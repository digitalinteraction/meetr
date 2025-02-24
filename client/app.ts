import { allCustomElements, defineCustomElements } from "@openlab/alembic";
import { createApp } from "vue";
import { RouterView } from "vue-router";

import { router } from "./router.js";
import "./styles.css";
// import { pinia } from './store.js'

defineCustomElements(allCustomElements);

createApp(RouterView).use(router).mount("#app");
