# Input 6 — image used by ACR push. OT SDK loaded at process start (slow).
FROM node:20-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm ci || npm install
COPY tsconfig.json ./
COPY src ./src
RUN npx tsc -p tsconfig.json || true

FROM node:20-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production
# Forces OT init on boot before server accepts traffic in broken readiness design
ENV OTEL_SDK_DISABLED=false
COPY --from=build /app /app
EXPOSE 8080
CMD ["node", "--import", "./dist/otel/bootstrap.js", "dist/server.js"]
