# Start with a node image with package info
# Then installs *all* npm packages and runs build script
FROM node:24-alpine AS builder
WORKDIR /app/
ENV NODE_ENV=development
COPY ["package*.json", "tsconfig.json", "/app/"]
RUN npm ci
COPY [ ".", "/app/" ]
ENV NODE_ENV=production
RUN npm run build:client

FROM nginx:1-alpine AS dist
COPY --from=builder --chown=nginx:nginx ["/app/client/dist/", "/usr/share/nginx/html/"]
