# Development

Notes on developing on the meetr project.

## setup

You will need Node.js & Docker installed

```bash

# run docker containers
# -> redis runs on localhost:6379
# -> postgres runs on localhost:5432
# -> remember to turn off after use
docker compose up -d

# install NPM dependencies
npm install

# run database migrations
npm run dev migrate up

# show current configuration and available options
# -> create a ".env" for secret configurations, see .env.example
# -> public values can be put into "app-config.json"
npm run dev config
```

## common commands

```bash
# start the server
# -> runs on localhost:3000
npm run server

# start the local client
# -> runs on localhost:8080
npm run client

# run the server CLI
npm run dev --help

# debug the server
npm run debug serve

# run code formatter
# -> you might want to do this in your IDE instead
npm run prettier

# cut a new release
# -> make sure changelog.md is up to date
# -> will bump the version and commit with the version + tag
# -> pushing this will trigger the CI to build the containers
npm version # major | minor | patch
```

## project overview

The project is made up of two parts, the **server** and **client**.

Key files and folders:

- `client/` ~ vue.js web-app
  - `api.ts` — an client for the server's HTTP API
  - `app.ts` — the entry-point for the web-app
  - `config.ts` — central place for web app configuration
  - `index.html` — the HTML app shell that vue is mounted onto
  - `lib.ts` — core utilities shared throughout the webapp
  - `router.ts` — the vue-router & place to define app views
  - `styles.css` — the CSS entrypoint
  - `components/` — shared components the app uses
  - `i18n/` — localisation files for text strings
  - `public/` — static assets that are served over HTTP
  - `styles/` — shared styles not defined through vue components
  - `views/` — router entrypoints
- `server/` ~ gruber HTTP server
  - `cli.ts` — server entry-point with different commands
  - `config.ts` — central place for server configuration
  - `database.ts` — central place for database types
  - `hack.ts` — one-time utilities to help development + deployment
  - `server.ts` — HTTP server entrypoint to define and run the server
  - `types.ts` — shared types for the entire server
  - `content/` — markdown content processed & served to the client
  - `lib/` — shared utilities for the server
  - `migrations/` — database migrations to be ran in order
