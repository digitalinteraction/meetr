import { defineRoute, HTTPError } from "gruber";
import fs from "node:fs/promises";

import { renderMarkdown } from "../lib/markdown.ts";
import { useConfig } from "../lib/mod.ts";

export const contentRoute = defineRoute({
  method: "GET",
  pathname: "/content/:slug",
  dependencies: {
    appConfig: useConfig,
  },
  async handler({ params, appConfig }) {
    try {
      const file = await fs.readFile(
        new URL(`./${params.slug}.md`, appConfig.content.directory),
        "utf8",
      );
      return new Response(await renderMarkdown(file), {
        headers: { "Content-Type": "text/html" },
      });
    } catch (error) {
      if (error instanceof Error) {
        console.log(error);
      }
      throw HTTPError.notFound();
    }
  },
});
