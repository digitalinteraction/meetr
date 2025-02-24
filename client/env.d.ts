/// <reference types="vite/client.js" />

// https://vitejs.dev/config/#define
declare const __APP_VERSION__: string;
declare const __APP_NAME__: string;

declare module "*.vue" {
  import type { DefineComponent } from "vue";
  const component: DefineComponent<{}, {}, any>;
  export default component;
}

declare module "*.css" {}
declare module "*.json" {
  export default any;
}
