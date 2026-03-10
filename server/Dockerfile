# Generates a container to run the compiled node.js scripts in
# -> Runs as the "node" user so any extra folders will need to be chown-ed
# -> Uses a multi-stage to compile JavaScript and produce a slim image

# [0] A common base for both stages
FROM node:24-alpine AS base
WORKDIR /app
RUN chown -R node:node /app && apk add --no-cache openssl libheif
USER node
COPY --chown=node ["package*.json", "tsconfig.json", "/app/"]

# [1] A builder to install modules and run a build
FROM base AS builder
ENV NODE_ENV=development
RUN npm ci
COPY --chown=node [".", "/app/"]
RUN npm run build:server

# [2] From the base again, install production dependencies and copy compiled code
FROM base AS dist
ENV NODE_ENV=production APP_HOSTNAME=0.0.0.0
RUN npm ci && npm cache clean --force
COPY --from=builder --chown=node ["/app/server/dist/", "/app/source/"]
WORKDIR /app/
ENTRYPOINT ["node", "source/cli.js"]
CMD ["serve"]
