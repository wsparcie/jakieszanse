#!/usr/bin/env bash
#
# Restore a backup made by scripts/backup.sh into $DATABASE_URL.
#
#   DATABASE_URL=postgres://... ./scripts/restore.sh backups/jakieszanse-YYYYmmdd-HHMMSS.dump.gz
#
# WARNING: --clean drops the objects that are in the dump before recreating them.
# Restore into an empty or disposable database, not production, unless you mean it.
#
set -euo pipefail

dump="${1:?usage: restore.sh <backup.dump.gz>}"
: "${DATABASE_URL:?DATABASE_URL must be set}"
[ -f "$dump" ] || { echo "no such file: $dump" >&2; exit 1; }

echo "[$(date -u +%FT%TZ)] restoring $dump into the database from DATABASE_URL"
gunzip -c "$dump" | pg_restore --clean --if-exists --no-owner --no-privileges -d "$DATABASE_URL"
echo "[$(date -u +%FT%TZ)] restore done"
