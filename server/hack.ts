// A place to experiment in the context of the codebase

import http from "node:http";

import express from "express";
import { defineRoute, RouteDefinition } from "gruber";
import { ExpressRouter } from "gruber/express-router.js";
import morgan from "morgan";
import { ServerSentEventMessage, ServerSentEventStream } from "gruber";

const methods = [
  "GET",
  "HEAD",
  "POST",
  "PUT",
  "DELETE",
  "OPTIONS",
  "PATCH",
] as const;

function fromEntries(input: any) {
  const output: any = {};
  for (const [key, value] of input) {
    if (output[key] !== undefined) {
      if (!Array.isArray(output[key])) output[key] = [output[key]];
      output[key].push(value);
    } else {
      output[key] = value;
    }
  }
  return output;
}

function pluck(input: any, keys: string[]): any {
  const output: any = {};
  for (const key of keys) output[key] = input[key];
  return output;
}

export async function echoCommand() {
  async function dump(request: Request) {
    let body: any = null;
    const ct = request.headers.get("content-type");
    if (ct?.startsWith("application/json")) body = await request.json();
    if (ct?.startsWith("application/x-www-form-urlencoded")) {
      body = fromEntries(await request.formData());
    }
    return {
      ...pluck(request, ["url", "method", "mode", "keepalive", "referrer"]),
      headers: fromEntries(request.headers),
      body,
    };
  }
  async function echo(request: Request) {
    return Response.json(await dump(request));
  }
  async function emit(id: string, request: Request) {
    const e = await dump(request);
    for (const session of sessions.get(id) ?? []) {
      session.controller.enqueue({
        data: JSON.stringify(e),
      });
    }
    return Response.json(e);
  }

  const sessions = new Map<
    string,
    {
      id: string;
      controller: ReadableStreamDefaultController<ServerSentEventMessage>;
    }[]
  >();

  const index = defineRoute({
    method: "GET",
    pathname: "/",
    handler() {
      return Response.json({
        message: "echo server",
        endpoints: [
          { path: "[any] /echo/*", info: "Reply back with whatever was sent" },
          { path: "[get] /session/", info: "Start a session" },
          { path: "[get] /watch/{session}", info: "Stream a session" },
          { path: "[any] /session/{session}/*", info: "Emit to a session" },
        ],
      });
    },
  });

  const session = defineRoute({
    method: "GET",
    pathname: "/session/",
    handler({ url }) {
      return Response.redirect(new URL("../watch/" + crypto.randomUUID(), url));
    },
  });

  const watch = defineRoute({
    method: "GET",
    pathname: "/watch/:session",
    handler({ params, request }) {
      const id = crypto.randomUUID();

      // Create a stream to send to the client
      const stream = new ReadableStream<ServerSentEventMessage>({
        start(controller) {
          const nv = sessions.get(params.session) ?? [];
          sessions.set(params.session, nv.concat({ id, controller }));
        },
        cancel() {
          // clean up?
        },
      });

      // Clean up the session on disconnect
      request.signal.addEventListener("abort", (e) => {
        const nv = sessions.get(params.session)?.filter((s) => s.id !== id);
        if (nv && nv.length === 0) sessions.delete(params.session);
        else if (nv) sessions.set(params.session, nv);
      });

      return new Response(stream.pipeThrough(new ServerSentEventStream()), {
        status: 200,
        headers: {
          "content-type": "text/event-stream",
          "cache-control": "no-cache",
          connection: "keep-alive",
        },
      });
    },
  });

  const routes: RouteDefinition[] = [index, session, watch];

  for (const method of methods) {
    routes.push(
      defineRoute({
        method,
        pathname: "/echo/*",
        handler: ({ request }) => echo(request),
      }),
    );

    routes.push(
      defineRoute({
        method,
        pathname: "/session/:session/*",
        handler: ({ params, request }) => emit(params.session, request),
      }),
    );
  }

  const router = new ExpressRouter({ routes });
  const app = express()
    .use(morgan("tiny"))
    .use(router.middleware())
    .disable("x-powered-by");

  const server = http.createServer(app);

  await new Promise<void>((resolve) => server.listen(4000, resolve));
  console.log("Listening on http://localhost:4000");
}
