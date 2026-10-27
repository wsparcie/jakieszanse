# ─── Base ─────────────────────────────────────────────────────────────────────
# Node 22 LTS (20 is end of life), pinned by digest. Debian slim: Prisma's engines need OpenSSL.
FROM node:22.23.4-bookworm-slim@sha256:de170b39439eb0e5a3444ad7d60b015614a381e10fecae2e30ec9e735122f38d AS base

RUN apt-get update \
    && apt-get install -y --no-install-recommends openssl \
    && rm -rf /var/lib/apt/lists/*
# pnpm comes from the "packageManager" field in package.json (pinned), not pnpm@latest.
RUN corepack enable
WORKDIR /app

# ─── Stage 1: Builder ─────────────────────────────────────────────────────────
FROM base AS builder

COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

COPY . .
RUN pnpm exec prisma generate \
    && pnpm run build \
    && pnpm exec tsc prisma/seed.ts --outDir dist-seed --module commonjs --target es2021 \
       --esModuleInterop --skipLibCheck
# Production dependencies only; keeps the generated client and the Prisma CLI (needed for migrate deploy).
RUN pnpm prune --prod

# ─── Stage 2: Runner ──────────────────────────────────────────────────────────
FROM base AS runner

ENV NODE_ENV=production
COPY --from=builder --chown=node:node /app/node_modules ./node_modules
COPY --from=builder --chown=node:node /app/dist ./dist
COPY --from=builder --chown=node:node /app/dist-seed ./dist-seed
COPY --chown=node:node package.json ./
COPY --chown=node:node prisma ./prisma

USER node
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=60s --retries=3 \
    CMD node -e "fetch('http://127.0.0.1:3000/api/v1/health').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

# Migrations, then the seed (admin only with SEED_ADMIN_PASSWORD, demo data only into an empty
# database), then the app. Binaries are called directly so pnpm is not fetched at runtime.
CMD ["sh", "-c", "./node_modules/.bin/prisma migrate deploy && node dist-seed/seed.js && exec node dist/main"]
