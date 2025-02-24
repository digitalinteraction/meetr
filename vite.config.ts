import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";

import pkg from "./package.json" with { type: "json" };

import { allCustomElements as alembicElements } from "@openlab/alembic";

const customElements = new Set(alembicElements.keys());
customElements.add("toolbar-layout");

const vueOptions = {
  template: {
    compilerOptions: { isCustomElement: (tag) => customElements.has(tag) },
  },
};

export default defineConfig({
  root: "client",
  server: {
    port: 8080,
  },
  plugins: [vue(vueOptions)],
  define: {
    __APP_NAME__: `"${pkg.name}"`,
    __APP_VERSION__: `"${pkg.version}"`,
  },
});
