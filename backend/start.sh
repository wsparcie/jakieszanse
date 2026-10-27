#!/bin/sh
# Container entrypoint: migrations, seed, then the app.
set -e

# Build DATABASE_URL from its parts when it is not given. The password is URL-encoded, so
# passwords with ':', '@', '/', '#' and the like work (raw, they break the URL: Prisma P1013).
if [ -z "$DATABASE_URL" ]; then
  password=$(node -e 'process.stdout.write(encodeURIComponent(process.env.POSTGRES_PASSWORD || ""))')
  export DATABASE_URL="postgresql://${POSTGRES_USER}:${password}@${POSTGRES_HOST:-postgres}:${POSTGRES_PORT:-5432}/${POSTGRES_DB}"
fi

./node_modules/.bin/prisma migrate deploy
# Admin only with SEED_ADMIN_PASSWORD; demo data only into an empty database.
node dist-seed/seed.js
exec node dist/main
