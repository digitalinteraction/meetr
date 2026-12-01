import fs from "node:fs/promises";
import crypto from "node:crypto";
import stream from "node:stream";
import webStream from "node:stream/web";

import bcrypt from "bcrypt";
import {
  assertRequestBody,
  Cors,
  defineRoute,
  FetchRouter,
  getRequestBody,
  HTTPError,
  serveHTTP,
  type ServerSentEventMessage,
  ServerSentEventStream,
  type SqlDependency,
  sseHeaders,
  Structure,
  trimIndentation,
  useRandom,
} from "gruber";
import { marked } from "marked";
import sharp from "sharp";
import vCard from "vcards-js";

import { appConfig } from "./config.ts";

import {
  sanitiseEmailAddress,
  terminator,
  useAuthz,
  useBroker,
  useEmail,
  useS3,
  useStore,
  useTokens,
} from "./lib/mod.ts";
import type {
  AttendanceRecord,
  ConnectionRecord,
  EventAttendee,
  EventRecord,
  LabelRecord,
  TaxonomyRecord,
  UserRecord,
} from "./types.ts";
import { useDatabase } from "./database.ts";

const SALT_ROUNDS = 10;

const indexRoute = defineRoute({
  method: "GET",
  pathname: "/",
  handler() {
    return Response.json({
      message: "ok",
      meta: appConfig.meta,
    });
  },
});

const healthzRoute = defineRoute({
  method: "GET",
  pathname: "/healthz",
  handler: () => terminator.getResponse(),
});

async function renderMarkdown(input: string) {
  return await marked(input);
}

const contentRoute = defineRoute({
  method: "GET",
  pathname: "/content/:slug",
  async handler({ params }) {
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

async function getUser(sql: SqlDependency, userId: number) {
  const [user = null] = await sql<UserRecord[]>`
    SELECT id, created, email, avatar_url, name, role, bio, match_token
    FROM users
    WHERE id = ${userId}
  `;
  return user;
}

async function getUserByEmail(sql: SqlDependency, email: string) {
  const [user = null] = await sql<UserRecord[]>`
    SELECT id, created, email, avatar_url, name, role, bio
    FROM users
    WHERE email = ${email}
  `;
  return user;
}

async function getUserByToken(sql: SqlDependency, token: string) {
  const [user = null] = await sql<UserRecord[]>`
    SELECT id, created, email, avatar_url, name, role, bio
    FROM users
    WHERE match_token = ${token}
  `;
  return user;
}

async function getEventAttendees(sql: SqlDependency, eventId: number) {
  return sql<EventAttendee[]>`
    SELECT users.id as user_id, users.name as name, users.role as role, users.avatar_url as avatar_url, users.bio as bio, attendance.answers as answers
    FROM attendance
    INNER JOIN users on attendance.user_id = users.id
    WHERE event_id = ${eventId}
  `;
}

// async function getEvent(sql: Sql, id: number | string) {
//   const numericId = typeof id === "string" ? parseInt(id) : id;
//   const [event = null] = await sql<EventRecord[]>`
//     SELECT id, created, slug, hero_url, name, location, organiser, content, questions, metadata
//     FROM events
//     WHERE id = ${numericId}
//   `;
//   return event;
// }

async function getEventBySlug(sql: SqlDependency, slug: string) {
  const [event = null] = await sql<EventRecord[]>`
    SELECT id, created, slug, hero_url, name, location, organiser, content, questions, start_time, end_time, metadata
    FROM events
    WHERE slug = ${slug}
  `;
  return event;
}

const eventDetailRoute = defineRoute({
  method: "GET",
  pathname: "/events/:slug",
  dependencies: {
    authz: useAuthz,
    sql: useDatabase,
  },
  async handler({ params, request, sql, authz }) {
    // Get the event
    const event = await getEventBySlug(sql, params.slug);
    if (!event) throw HTTPError.notFound();
    event.content = await renderMarkdown(event.content);

    // Get event attendees
    const attendees = await getEventAttendees(sql, event.id);

    let connections: ConnectionRecord[] = [];

    // Try get the user
    const auth = await authz
      .assertUser(request, { scope: "user:events" })
      .catch(() => null);

    // Get connections if there is a user
    if (auth) {
      // TODO: ???
      connections = await sql<ConnectionRecord[]>`
        SELECT id, created, user_id, target_id, kind, metadata
        FROM connections
        WHERE user_id = ${auth.userId}
      `;
    }

    const metIds = connections
      .filter((c) => c.kind === "met")
      .map((c) => c.target_id);

    const met = await sql`
      SELECT id, created, email, avatar_url, name, role, bio, match_token
      FROM users
      WHERE id IN ${sql(metIds)}
    `;

    const profile = attendees.find((r) => r.user_id === auth?.userId) ?? null;

    return Response.json({ event, attendees, connections, profile, met });
  },
});

async function getUserEvents(sql: SqlDependency, userId: number) {
  return sql<EventRecord[]>`
    SELECT events.id, events.created, events.slug, events.hero_url, events.name, events.location, events.organiser, events.content, events.questions, events.metadata, events.start_time, events.end_time
    FROM events
    INNER JOIN attendance ON attendance.event_id = events.id
    WHERE attendance.user_id = ${userId}
  `;
}

async function getUserConnections(sql: SqlDependency, userId: number) {
  return sql<ConnectionRecord[]>`
    SELECT id, created, user_id, target_id, kind, metadata
    FROM connections
    WHERE user_id = ${userId}
  `;
}

const meRoute = defineRoute({
  method: "GET",
  pathname: "/users/me",
  dependencies: {
    authz: useAuthz,
    sql: useDatabase,
  },
  async handler({ request, sql, authz }) {
    const auth = await authz.assertUser(request, { scope: "user" });
    const user = await getUser(sql, auth.userId);

    if (!user) throw HTTPError.unauthorized();

    return Response.json({
      user,
      events: await getUserEvents(sql, user.id),
      connections: await getUserConnections(sql, user.id),
      matchToken: user.match_token,
    });
  },
});

async function clearAttendance(
  sql: SqlDependency,
  eventId: number,
  userId: number,
) {
  await sql`
    DELETE FROM attendance
    WHERE event_id = ${eventId}
      AND user_id = ${userId}
  `;
}

async function createAttendance(
  sql: SqlDependency,
  eventId: number,
  userId: number,
  answers: any,
) {
  const insert = {
    event_id: eventId,
    user_id: userId,
    answers: sql.json(answers),
  };
  const [record] = await sql<AttendanceRecord[]>`
    INSERT INTO attendance ${sql(insert)}
    RETURNING id, created, user_id, event_id, answers
  `;
  return record;
}

// function labelStructure(values: string) {
//   return
// }

async function getTaxonomyAndLabels(
  sql: SqlDependency,
  taxonomyId: string | number,
) {
  const id = typeof taxonomyId === "string" ? parseInt(taxonomyId) : taxonomyId;

  const [taxonomy = null] = await sql<TaxonomyRecord[]>`
    SELECT id, created, name, icon
    FROM taxonomies
    WHERE id = ${id}
  `;
  if (!taxonomy) return null;
  const labels = await sql<LabelRecord[]>`
    SELECT id, created, name, icon, taxonomy_id
    FROM labels
    WHERE taxonomy_id = ${id}
  `;
  return Object.assign(taxonomy, { labels });
}

async function getEventQuestionStructure(
  sql: SqlDependency,
  event: EventRecord,
) {
  const options: Record<string, Structure<any>> = {};

  for (const question of event.questions) {
    if (question.type === "string") {
      options[question.id] = Structure.string();
    }
    if (question.type === "label") {
      const tax = await getTaxonomyAndLabels(sql, question.taxonomy_id);
      if (!tax) continue;
      options[question.id] = Structure.array(
        Structure.union(tax.labels.map((l) => Structure.literal(l.id))),
      );
    }
  }
  return Structure.object(options);
}

const attendRoute = defineRoute({
  method: "POST",
  pathname: "/events/:slug/attendance",
  dependencies: {
    authz: useAuthz,
    sql: useDatabase,
  },
  async handler({ request, params, sql, authz }) {
    const auth = await authz.assertUser(request, {
      scope: "user:events",
    });
    const event = await getEventBySlug(sql, params.slug);
    if (!event) throw HTTPError.notFound();

    const answers = assertRequestBody(
      await getEventQuestionStructure(sql, event),
      await request.json(),
    );

    await clearAttendance(sql, event.id, auth.userId);
    await createAttendance(sql, event.id, auth.userId, answers);

    return new Response("ok");
  },
});

const unattendRoute = defineRoute({
  method: "DELETE",
  pathname: "/events/:slug/attendance",
  dependencies: {
    authz: useAuthz,
    sql: useDatabase,
  },
  async handler({ request, params, sql, authz }) {
    const auth = await authz.assertUser(request, {
      scope: "user:events",
    });
    const event = await getEventBySlug(sql, params.slug);
    if (!event) throw HTTPError.notFound();

    await clearAttendance(sql, event.id, auth.userId);

    return new Response("ok");
  },
});

const RegisterBody = Structure.object({
  email: Structure.string(),
  password: Structure.string(),
  name: Structure.string(),
  role: Structure.string(),
  bio: Structure.string(),
});

function getFormStrings<T extends string>(data: FormData, strings: T[]) {
  const record: Record<T, string | null> = {} as any;
  for (const key of strings) {
    record[key] =
      typeof data.get(key) === "string" ? (data.get(key) as string) : null;
  }
  return record;
}

function randomMatchToken(length: number) {
  const r = useRandom();
  const characters =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let output = "";
  for (let i = 0; i < length; i++) {
    output += characters[Math.floor(Math.random() * characters.length)];
  }
  return output;
}

async function getMatchToken(sql: SqlDependency) {
  const records = await sql<{ token: string }[]>`
    SELECT match_token as token FROM users
  `;
  const set = new Set(records.map((r) => r.token));

  for (let i = 0; i < 100; i++) {
    const token = randomMatchToken(8);
    if (!set.has(token)) return token;
  }
  throw new Error("Failed to randomly generate token");
}

const registerRoute = defineRoute({
  method: "POST",
  pathname: "/users/register",
  dependencies: {
    sql: useDatabase,
    s3: useS3,
    tokens: useTokens,
  },
  async handler({ request, sql, s3, tokens }) {
    const data = await request.formData();
    const fields = getFormStrings(data, [
      "email",
      "password",
      "name",
      "bio",
      "role",
    ]);
    fields.role = "";
    const insert = assertRequestBody(RegisterBody, fields);
    insert.email = sanitiseEmailAddress(insert.email);
    insert.password = await bcrypt.hash(insert.password, SALT_ROUNDS);

    const match_token = await getMatchToken(sql);
    const avatar = data.get("avatar");

    const exists = await getUserByEmail(sql, insert.email);
    if (exists) throw HTTPError.badRequest("already_exists");

    const record = await sql.begin(async (trx) => {
      const [record] = await trx<UserRecord[]>`
        INSERT INTO users ${trx({ ...insert, match_token })}
        RETURNING id, created, email, avatar_url, name, role, bio
      `;

      if (avatar instanceof File) {
        const resizer = sharp().resize(512).toFormat("webp").rotate();
        const readable = stream.Readable.fromWeb(
          avatar.stream() as webStream.ReadableStream,
        ).pipe(resizer);

        const filename = `avatars/${record.id}.webp`;
        await s3.putObject(
          appConfig.s3.bucketName,
          filename,
          readable,
          undefined,
          { "x-amz-acl": "public-read" },
        );

        record.avatar_url = new URL(filename, appConfig.s3.cdnUrl).toString();

        await trx`
          UPDATE users
          SET avatar_url = ${record.avatar_url}
          WHERE id = ${record.id}
        `;
      }

      // TODO: send email verification ...

      return record;
    });

    const token = await tokens.sign("user", {
      userId: record.id,
      maxAge: appConfig.auth.sessionAge,
    });
    const headers = new Headers();
    headers.set("Set-Cookie", cookie(token, appConfig.auth.sessionAge));

    return Response.json(record, { headers });
  },
});

const UpdateProfileBody = Structure.partial({
  email: Structure.string(),
  password: Structure.string(),
  name: Structure.string(),
  bio: Structure.string(),
});

const updateProfileRoute = defineRoute({
  method: "PATCH",
  pathname: "/users/me",
  dependencies: {
    authz: useAuthz,
    sql: useDatabase,
  },
  async handler({ request, authz, sql }) {
    const auth = await authz.assertUser(request, { scope: "user" });
    const patch = await assertRequestBody(UpdateProfileBody, request);

    if (Object.keys(auth).length == 0) throw HTTPError.badRequest("no_update");

    const [record] = await sql<UserRecord[]>`
      UPDATE users
      SET ${sql(patch)}
      WHERE id = ${auth.userId}
    `;
    return Response.json(record);
  },
});

function cookie(token: string, maxAge: number) {
  return `${appConfig.auth.cookieName}=${token}; Max-Age=${maxAge / 1_000}; Path=/; HttpOnly`;
}

function expiredCookie() {
  return `${appConfig.auth.cookieName}=deleted; Expires=Thu, 01 Jan 1970 00:00:00 GMT; Path=/; HttpOnly`;
}

type UserRecordWithPassword = UserRecord & {
  password: string;
};

async function checkUser(sql: SqlDependency, email: string, password: string) {
  const [record = null] = await sql<UserRecordWithPassword[]>`
    SELECT id, created, email, avatar_url, name, role, bio, password
    FROM users
    WHERE email = ${email}
  `;
  if (!record) return null;

  if (!(await bcrypt.compare(password, record.password))) return null;

  return record;
}

const LoginBody = Structure.object({
  emailAddress: Structure.string(),
  password: Structure.string(),
});

const loginRoute = defineRoute({
  method: "POST",
  pathname: "/users/login",
  dependencies: {
    sql: useDatabase,
    tokens: useTokens,
  },
  async handler({ request, sql, tokens }) {
    const body = assertRequestBody(LoginBody, await getRequestBody(request));
    body.emailAddress = sanitiseEmailAddress(body.emailAddress);

    const user = await checkUser(sql, body.emailAddress, body.password);
    if (!user) throw HTTPError.unauthorized();

    const token = await tokens.sign("user", {
      userId: user.id,
      maxAge: appConfig.auth.sessionAge,
    });
    const headers = new Headers();
    headers.set("Set-Cookie", cookie(token, appConfig.auth.sessionAge));

    return new Response("ok", { headers });
  },
});

const ForgotBody = Structure.object({
  emailAddress: Structure.string(),
});

interface ResetCeremony {
  userId: number;
}

function sha256(input: string) {
  return crypto.createHash("sha256").update(input).digest("hex");
}

const forgotRoute = defineRoute({
  method: "POST",
  pathname: "/users/forgot",
  dependencies: {
    sql: useDatabase,
    email: useEmail,
    store: useStore,
    random: useRandom,
  },
  async handler({ request, sql, email, store, random }) {
    const body = assertRequestBody(ForgotBody, await getRequestBody(request));
    const emailAddress = sanitiseEmailAddress(body.emailAddress);

    const user = await getUserByEmail(sql, emailAddress);

    if (user) {
      const token = random.uuid();
      await store.set<ResetCeremony>(
        `/password-reset/${sha256(token)}`,
        { userId: user.id },
        { maxAge: 15 * 60 * 1_000 },
      );

      const link = new URL("forgot", appConfig.client.url);
      link.hash = "token=" + token;

      await email.send({
        emailAddress: emailAddress,
        subject: "Forgotten Password - Meetr",
        html: trimIndentation`
          <p>Here is your password-reset link. If you did not request it, please ignore this email.</p>
          <p>
            <a href="${link.toString()}">Reset my password</a>
          </p>
        `,
      });
    }

    return new Response("ok");
  },
});

const ResetBody = Structure.object({
  emailAddress: Structure.string(),
  password: Structure.string(),
  token: Structure.string(),
});

const resetRoute = defineRoute({
  method: "POST",
  pathname: "/users/reset",
  dependencies: {
    sql: useDatabase,
    store: useStore,
  },
  async handler({ request, sql, store }) {
    const body = assertRequestBody(ResetBody, await getRequestBody(request));
    const emailAddress = sanitiseEmailAddress(body.emailAddress);

    const user = await getUserByEmail(sql, emailAddress);
    if (!user) throw HTTPError.unauthorized();

    const key = `/password-reset/${sha256(body.token)}`;

    // TODO: could drop emailAddress from ResetBody
    const ceremony = await store.get<ResetCeremony>(key);
    if (!ceremony || ceremony.userId !== user.id) {
      throw HTTPError.unauthorized();
    }

    await store.delete(key);

    const newPassword = await bcrypt.hash(body.password, SALT_ROUNDS);

    await sql`
      UPDATE users
      SET password = ${newPassword}
      WHERE id = ${user.id}
    `;

    return new Response("ok");
  },
});

const logoutRoute = defineRoute({
  method: "POST",
  pathname: "/users/logout",
  async handler() {
    const headers = new Headers();
    headers.set("Set-Cookie", expiredCookie());
    return new Response("ok", { headers });
  },
});

async function clearConnection(
  sql: SqlDependency,
  userId: number,
  targetId: number,
  kind: string,
) {
  await sql`
    DELETE FROM connections
    WHERE user_id = ${userId} 
      AND target_id = ${targetId}
      AND kind = ${kind}
  `;
}

async function createConnection(
  sql: SqlDependency,
  userId: number,
  targetId: number,
  kind: string,
) {
  await clearConnection(sql, userId, targetId, kind);

  const insert = {
    user_id: userId,
    target_id: targetId,
    kind: kind,
  };

  const [record] = await sql<ConnectionRecord[]>`
    INSERT INTO connections ${sql(insert)}
    RETURNING id, created, user_id, target_id, kind, metadata
  `;

  return record;
}

const interestedRoute = defineRoute({
  method: "POST",
  pathname: "/users/:id/interest",
  dependencies: {
    authz: useAuthz,
    sql: useDatabase,
  },
  async handler({ request, params, sql, authz }) {
    const auth = await authz.assertUser(request, { scope: "user" });

    const record = await createConnection(
      sql,
      auth.userId,
      parseInt(params.id),
      "interest",
    );

    return Response.json(record);
  },
});

const uninterestedRoute = defineRoute({
  method: "DELETE",
  pathname: "/users/:id/interest",
  dependencies: {
    authz: useAuthz,
    sql: useDatabase,
  },
  async handler({ request, params, sql, authz }) {
    const auth = await authz.assertUser(request, { scope: "user" });

    await clearConnection(sql, auth.userId, parseInt(params.id), "interest");

    return Response.json("ok");
  },
});

const MatchBody = Structure.object({
  // id: Structure.number(),
  token: Structure.string(),
});

const matchRoute = defineRoute({
  method: "POST",
  pathname: "/match",
  dependencies: {
    authz: useAuthz,
    sql: useDatabase,
  },
  async handler({ request, sql, authz }) {
    const auth = await authz.assertUser(request, { scope: "user" });

    const body = assertRequestBody(MatchBody, await request.json());

    const target = await getUserByToken(sql, body.token);
    if (!target) throw HTTPError.unauthorized();

    await createConnection(sql, auth.userId, target.id, "met");
    await createConnection(sql, target.id, auth.userId, "met");

    return new Response("ok");
  },
});

const taxonomiesRoute = defineRoute({
  method: "GET",
  pathname: "/taxonomies",
  dependencies: {
    sql: useDatabase,
  },
  async handler({ sql }) {
    const taxonomies = await sql<TaxonomyRecord[]>`
      SELECT id, created, name, icon
      FROM taxonomies
    `;
    const labels = await sql<LabelRecord[]>`
      SELECT id, created, name, icon, taxonomy_id
      FROM labels
    `;

    const results: any[] = [];

    for (const taxonomy of taxonomies) {
      results.push({
        ...taxonomy,
        labels: labels.filter((l) => l.taxonomy_id === taxonomy.id),
      });
    }

    return Response.json(results);
  },
});

type UserEvent = {
  kind: string;
  payload: any;
};

const streamUserEventsRoute = defineRoute({
  method: "GET",
  pathname: "/users/events",
  dependencies: {
    authz: useAuthz,
    broker: useBroker,
  },
  async handler({ request, authz, broker }) {
    const auth = await authz.assertUser(request);

    const transformer = new TransformStream<UserEvent, ServerSentEventMessage>({
      transform({ kind, ...payload }, controller) {
        controller.enqueue({
          event: kind,
          data: JSON.stringify(payload),
        });
      },
    });

    const stream = broker
      .stream<UserEvent>(`/users/${auth.userId}/events`)
      .pipeThrough(transformer)
      .pipeThrough(new ServerSentEventStream());

    setImmediate(() => {
      broker.emit(`/users/${auth.userId}/events`, { kind: "ping" });
    });

    return new Response(stream, {
      headers: sseHeaders,
    });
  },
});

const UserEventBody = Structure.union([
  Structure.object({
    kind: Structure.literal("join"),
  }),
]);

const pushUserEventRoute = defineRoute({
  method: "POST",
  pathname: "/users/:token/events",
  dependencies: {
    authz: useAuthz,
    sql: useDatabase,
    broker: useBroker,
  },
  async handler({ request, params, sql, authz, broker }) {
    await authz.assertUser(request);

    const target = await getUserByToken(sql, params.token);
    if (!target) return new Response("ok");

    // TODO: validate JSON payload

    broker.emit(
      `/users/${target.id}/events`,
      // assertRequestBody(UserEventBody, await getRequestBody(request)),
      await request.json(),
    );

    return new Response("ok");
  },
});

const matchVcardRoute = defineRoute({
  method: "GET",
  pathname: "/vcard/:token",
  dependencies: {
    sql: useDatabase,
  },
  async handler({ params, sql }) {
    const user = await getUserByToken(sql, params.token);
    if (!user) throw HTTPError.notFound();

    const card = vCard();
    const [first, ...rest] = user.name.split(/\s+/);
    card.uid = new URL(`user/${params.token}`, appConfig.client.url).toString();
    card.firstName = first;
    card.lastName = rest.join(" ");
    card.email = user.email;
    card.title = user.role;
    card.note = "Added through Meetr by Open Lab";
    card.source = appConfig.client.url.toString();

    if (user.avatar_url) {
      const img = await fetch(user.avatar_url);
      const b64 = Buffer.from(await img.arrayBuffer()).toString("base64");
      card.photo.embedFromString(b64, "image/webp");
    }

    return new Response(card.getFormattedString(), {
      headers: {
        "content-type": "text/vcard",
      },
    });
  },
});

const eventDash = defineRoute({
  method: "GET",
  pathname: "/events/:slug/dashboard",
  dependencies: {
    sql: useDatabase,
  },
  async handler({ request, sql, params }) {
    const event = await getEventBySlug(sql, params.slug);
    if (!event) throw HTTPError.notFound();

    const authz = request.headers.get("Authorization");

    if (authz !== "meetr-dash " + appConfig.client.dashboardToken) {
      throw HTTPError.unauthorized();
    }

    const attendees = await getEventAttendees(sql, event.id);

    const connections = await sql<ConnectionRecord[]>`
      SELECT id, created, user_id, target_id, kind, metadata
      FROM connections
      WHERE user_id IN ${sql(attendees.map((a) => a.user_id))}
        AND target_id IN ${sql(attendees.map((a) => a.user_id))}
    `;

    // De-duplicate records so only 1 exists for each user pair
    const visited = new Set<`${string}-${string}`>();
    const deduped: ConnectionRecord[] = [];
    for (const record of connections) {
      if (visited.has(`${record.user_id}-${record.target_id}`)) continue;
      if (visited.has(`${record.target_id}-${record.user_id}`)) continue;
      visited.add(`${record.user_id}-${record.target_id}`);
      visited.add(`${record.target_id}-${record.user_id}`);
      deduped.push(record);
    }

    return Response.json({ event, attendees, connections: deduped });
  },
});

const routes = [
  indexRoute,
  healthzRoute,
  contentRoute,
  eventDetailRoute,
  meRoute,
  registerRoute,
  attendRoute,
  unattendRoute,
  interestedRoute,
  uninterestedRoute,
  loginRoute,
  logoutRoute,
  matchRoute,
  taxonomiesRoute,
  forgotRoute,
  resetRoute,
  streamUserEventsRoute,
  pushUserEventRoute,
  matchVcardRoute,
  eventDash,
];

export interface ServerOptions {
  port: string;
  hostname: string;
}

export async function runServer() {
  const { port, hostname } = appConfig.server;

  const sql = useDatabase();
  const store = useStore();

  const cors = new Cors({
    origins: [appConfig.client.url.origin],
    credentials: true,
  });

  const router = new FetchRouter({ routes, log: true, cors });

  const server = await serveHTTP({ port, hostname, grace: 5000 }, (r) =>
    router.getResponse(r),
  );

  // await terminator.waitForSignals();

  terminator.start(async () => {
    await store.dispose();
    await sql.end();
    await server.stop();
  });
}
