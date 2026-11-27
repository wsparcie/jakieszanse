#!/usr/bin/env bash
#
# Scheduled PostgreSQL backup. Most app data (universities, programmes, ELA statistics)
# can be re-imported, but user accounts and saved shortlists cannot — back those up.
#
# Usage:
#   DATABASE_URL=postgres://... ./scripts/backup.sh
# Env:
#   BACKUP_DIR             where dumps go            (default ./backups)
#   BACKUP_RETENTION_DAYS  keep this many days       (default 14)
#   PG_DUMP                pg_dump binary             (default pg_dump)
#
# The pg_dump client must be the same major version as the server (a v16 client cannot dump
# a v17 server). Inside the Postgres container, `pg_dump` already matches.
#
# Restore a dump:
#   gunzip -c backups/jakieszanse-YYYYmmdd-HHMMSS.dump.gz \
#     | pg_restore --clean --if-exists --no-owner -d "$DATABASE_URL"
#
# Run it from cron or a Coolify scheduled task, e.g. daily at 03:30:
#   30 3 * * * DATABASE_URL=... /app/scripts/backup.sh >> /var/log/jakieszanse-backup.log 2>&1
#
set -euo pipefail

: "${DATABASE_URL:?DATABASE_URL must be set}"
BACKUP_DIR="${BACKUP_DIR:-./backups}"
BACKUP_RETENTION_DAYS="${BACKUP_RETENTION_DAYS:-14}"
PG_DUMP="${PG_DUMP:-pg_dump}"

mkdir -p "$BACKUP_DIR"
timestamp="$(date -u +%Y%m%d-%H%M%S)"
target="$BACKUP_DIR/jakieszanse-$timestamp.dump.gz"
tmp="$target.part"

echo "[$(date -u +%FT%TZ)] dumping database to $target"
# Custom format keeps indexes and lets pg_restore be selective; gzip keeps the file small.
if "$PG_DUMP" --format=custom --no-owner --no-privileges "$DATABASE_URL" | gzip -9 > "$tmp"; then
  mv "$tmp" "$target"
  echo "[$(date -u +%FT%TZ)] backup written: $(du -h "$target" | cut -f1)"
else
  rm -f "$tmp"
  echo "[$(date -u +%FT%TZ)] backup FAILED" >&2
  exit 1
fi

# Remove dumps older than the retention window.
find "$BACKUP_DIR" -name 'jakieszanse-*.dump.gz' -type f -mtime "+$BACKUP_RETENTION_DAYS" -delete
echo "[$(date -u +%FT%TZ)] done; kept the last $BACKUP_RETENTION_DAYS days in $BACKUP_DIR"
