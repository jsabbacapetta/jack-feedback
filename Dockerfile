# syntax=docker/dockerfile:1.7

# --------------------------------------------------------------------------
# Stage 1: Dependencies — install npm packages (incl. native modules)
# --------------------------------------------------------------------------
FROM node:22-alpine AS deps

WORKDIR /app

# Build toolchain for native addons: better-sqlite3 and bcrypt compile from
# source on musl/alpine (no prebuilt binaries). python3/make/g++ are required.
RUN apk add --no-cache libc6-compat python3 make g++

COPY package.json package-lock.json* ./
RUN npm ci

# --------------------------------------------------------------------------
# Stage 2: Builder — compile Next.js standalone bundle
# --------------------------------------------------------------------------
FROM node:22-alpine AS builder

WORKDIR /app

RUN apk add --no-cache libc6-compat

COPY --from=deps /app/node_modules ./node_modules
COPY . .

ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_ENV=production

RUN npm run build

# --------------------------------------------------------------------------
# Stage 3: Runner — minimal production image
# --------------------------------------------------------------------------
FROM node:22-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME=0.0.0.0
ENV NEXT_TELEMETRY_DISABLED=1
# SQLite file lives on a mounted volume; migrations are read from /app/db/migrations.
ENV DATABASE_PATH=/app/data/feedback.db
ENV DRIZZLE_MIGRATIONS_DIR=/app/db/migrations

RUN apk add --no-cache libc6-compat \
  && addgroup --system --gid 1001 appgroup \
  && adduser --system --uid 1001 --ingroup appgroup appuser

# Standalone server bundle + static assets + public dir
COPY --from=builder /app/public ./public
COPY --from=builder --chown=appuser:appgroup /app/.next/standalone ./
COPY --from=builder --chown=appuser:appgroup /app/.next/static ./.next/static

# Drizzle migrations applied programmatically by src/lib/db/index.ts on startup
COPY --from=builder --chown=appuser:appgroup /app/db/migrations ./db/migrations

# Writable data dir for the SQLite database (mount a named volume here)
RUN mkdir -p /app/data && chown -R appuser:appgroup /app/data
VOLUME ["/app/data"]

USER appuser

EXPOSE 3000

# Liveness: the public form root returns 200 without auth.
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3000/login >/dev/null 2>&1 || exit 1

CMD ["node", "server.js"]
