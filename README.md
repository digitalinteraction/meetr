# Meetr

> Let's connect.

Meetr is a prototype networking tool for in-person events. Attendees make a
profile for an event by answering a few questions set by the organiser. The app
suggests people they should meet, and they swap contact details by
scanning each other's QR codes. Organisers get a live dashboard showing how
connections form during the event to prompt connections during the event.

Meetr was built as part of the NortHFutures research
project at Newcastle University.

## Design goals

- **Minimal friction** — We don’t want using Meetr to get in the way of meaningful conversations or interactions
- **Useful** — We want using the app to be mutually beneficial, so not to force an app or experience on people if it isn’t also useful to them too
- **Interconnected** — ideally, we’d like Meetr to be embedded in events to create the most cohesive experience possible, you shouldn’t need 3 accounts or use several websites for a single event
- **In-person** — Meetr is all about facilitating in-person connections and getting people talking to each other
- **Configurable** — The server + client run with sensible defaults but are also configurable for different deployments
- **Network mapping** — Find ways of mapping networks of people that doesn't introduce friction and stays up-to-date.

## Features

**For attendees**

- Quickly create an account with a name, email, bio and profile photo
- Register for an event and answer that event's questions
- See suggested matches based on your answers
- Browse other attendees and add people to find people you'd like to meet
- Exchange details in person through a personal QR code (`match_token`)
- Keep a list of people you've met and download their details as a vCard

**For organisers**

- Each event is configured with with custom questions and markdown content
  e.g. for the schedule or key event details
- Add custom questions that are free text or drop-downs
- Pick which questions are used to match attendees, e.g. if they have a similar interest in the same theme(s)
- Display a live dashboard at events that shows live connections & a leaderboard
  to prompt more connections

## Development

see:

- [DEVELOPMENT.md](./DEVELOPMENT.md)
- [ARCHITECTURE.md](./ARCHITECTURE.md)

## Deployment

Meetr is designed to be deployed as two containers, one for the server and one for the client. The server client is Node.js based and the client is nginx based. You could run them in a simple `docker-compose.yml` file with postgres and traefik or in a Kubernetes cluster with an ingress infront of them.

These values need to be set in production or the container will not start:

- `client.dashboardToken`
- `jwt.secret`

Known issues:

- set `nginx.ingress.kubernetes.io/proxy-body-size: 10m` on any ingress' in front of the app.
- The `nginx.conf` needs to be added to the client container.

> TODO: finish this

## Configuration

### server

This was generated using the `server/cli.ts config` command

> NOTE: the container defaults to `NODE_ENV=production` and `APP_HOSTNAME=0.0.0.0`

Usage:

| name                  | type   | flag   | variable           | fallback                                   |
| --------------------- | ------ | ------ | ------------------ | ------------------------------------------ |
| auth.cookieName       | string | ~      | AUTH_COOKIE        | meetr_session                              |
| client.dashboardToken | string | ~      | DASHBOARD_TOKEN    | not_secret                                 |
| client.url            | url    | ~      | CLIENT_URL         | http://localhost:8080/                     |
| content.directory     | url    | ~      | CONTENT_DIRECTORY  | file:///<redacted>                         |
| email.apiKey          | string | ~      | EMAIL_API_TOKEN    |                                            |
| email.fromAddress     | string | ~      | EMAIL_FROM_ADDRESS | noreply@openlab.dev                        |
| env                   | string | ~      | NODE_ENV           | development                                |
| jwt.audience          | string | ~      | JWT_AUDIENCE       | meetr                                      |
| jwt.issuer            | string | ~      | JWT_ISSUER         | meetr                                      |
| jwt.secret            | string | ~      | JWT_SECRET         | not_secret                                 |
| meta.name             | string | ~      | APP_NAME           | @openlab/meetr                             |
| meta.version          | string | ~      | APP_VERSION        | 0.2.10                                     |
| postgres.url          | url    | ~      | DATABASE_URL       | postgres://user:secret@127.0.0.1:5432/user |
| redis.prefix          | string | ~      | REDIS_PREFIX       |                                            |
| redis.url             | url    | ~      | REDIS_URL          | redis://127.0.0.1:6379                     |
| s3.accessKey          | string | ~      | S3_ACCESS_KEY      |                                            |
| s3.bucketName         | string | ~      | S3_BUCKET_NAME     |                                            |
| s3.cdnUrl             | string | ~      | S3_CDN_URL         |                                            |
| s3.endpoint           | string | ~      | S3_ENDPOINT        | ams3.digitaloceanspaces.com                |
| s3.secretKey          | string | ~      | S3_SECRET_KEY      |                                            |
| server.hostname       | string | --host | APP_HOSTNAME       | 127.0.0.1                                  |
| server.port           | number | --port | APP_PORT           | 3000                                       |
| server.url            | url    | ~      | SELF_URL           | http://localhost:3000/                     |

Default:

```json
{
  "env": "development",
  "meta": {
    "name": "@openlab/meetr",
    "version": "0.2.10"
  },
  "server": {
    "port": 3000,
    "hostname": "127.0.0.1",
    "url": "http://localhost:3000/"
  },
  "client": {
    "url": "http://localhost:8080/",
    "dashboardToken": "not_secret"
  },
  "postgres": {
    "url": "postgres://user:secret@127.0.0.1:5432/user"
  },
  "email": {
    "apiKey": "",
    "fromAddress": "noreply@openlab.dev"
  },
  "redis": {
    "url": "redis://127.0.0.1:6379",
    "prefix": ""
  },
  "jwt": {
    "secret": "not_secret",
    "issuer": "meetr",
    "audience": "meetr"
  },
  "auth": {
    "cookieName": "meetr_session"
  },
  "content": {
    "directory": "file:///<redacted>"
  },
  "s3": {
    "endpoint": "ams3.digitaloceanspaces.com",
    "accessKey": "",
    "secretKey": "",
    "bucketName": "",
    "cdnUrl": ""
  }
}
```

### client

The client can be configured by mounting in a `/usr/share/nginx/html/config.js`
that looks like:

```js
window.CONFIG = {
  // URL references to configure the app + how to talk to the API
  SELF_URL: "https://example.com/",
  SERVER_URL: "https://example.com/api/",

  // (optional) tracking variables for a https://umami.is/ instance
  TRACKING_URL: "https://example/script.js",
  TRACKING_ID: "this_is_not_secret",
};
```

## Deployments

We've used Meetr at events across the North of England and iteratively improved
the experience each time based on real-life experience from people using the app.

- March 2025 — **Venture Fest** @ Newcastle Civic Centre, Newcastle upon Tyne
- May 2025 — **NortHFutures All-Hands** @ The Core, Newcastle upon Tyne
- June 2025 — **TechNext** @ Northumbria University, Newcastle upon Tyne
- October 2025 — **NortHFutures All-Hands** @ The Urban Sciences Building, Newcastle upon Tyne
- April 2026 — **NHSA "Commercialising Cell and Gene Therapies"** @ The Frederick Douglass Centre, Newcastle upon Tyne
- June 2026 — **NortHFutures Public Showcase** @ The Urban Sciences Building, Newcastle upon Tyne
- July 2026 — **Future Proofing Northern Prevention Research** @ City Labs 1.0, Manchester
- September 2026 — **Digital influences, Wellbeing and the digital lives of young people** @ The Calman Learning Centre, Durham
- November 2026 — **Women’s Health in the North of England** @ Millennium Gallery, Sheffield

With some rough stats of:

- 342 accounts created
- 378 per-event profiles created
- 354 connections made (two people exchanging their details)

> as of December 2026

## Roadmap

**near term**

- A review of the app flows to further reduce friction
- Develop new Meetr branding seperated from NortHFutures
- Add private notes to connections
- Contribute [gruber-hacks](./server/lib/gruber-hack.ts) back to Gruber,
  notably the new `Table` & `Postgres` abstractions
- Accessibilty audit of the redesign to ensure WCAG compliance
- Complete a security audit of the code-base

**future ideas**

- Features that inspire people to use the app a second time when they've already met
- Build up "wish lists" of people you'd like to meet
- Move towards passkeys
- Event dashboard, a dashboard for organisers to sign in, create, manage & run networking events
- Curated meets, allow event organisers to set up connections for their attendees
- Posters, integrate with poster-type events to collect posters and encourage engagement
- More playful interactions when exchanging contact cards

## Changelog

See [CHANGELOG.md](./CHANGELOG.md).
