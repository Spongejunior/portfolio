# The build reads content from the API, so BACKEND_URL must be reachable while building.
FROM node:24-slim AS build
WORKDIR /app
ARG BACKEND_URL
ARG SITE_URL
ENV BACKEND_URL=$BACKEND_URL SITE_URL=$SITE_URL DOCKER_BUILD=1 NEXT_TELEMETRY_DISABLED=1
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:24-slim
WORKDIR /app
ARG BACKEND_URL
ARG SITE_URL
ENV NODE_ENV=production HOSTNAME=0.0.0.0 PORT=3000 BACKEND_URL=$BACKEND_URL SITE_URL=$SITE_URL
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
USER node
EXPOSE 3000
# Also needs REVALIDATE_SECRET at run time.
CMD ["node", "server.js"]
