# Deployment & exposure runbook

Production runs on **Coolify** with [`docker-compose.coolify.yml`](../docker-compose.coolify.yml).
The frontend (nginx) publishes port **3010** and proxies `/api` to the backend over the stack
network. This file lists the **exposure steps (29-31)** that an operator performs on the tunnel
host, the firewall and Coolify, they cannot be done from the dev workspace.

> **Keep real internal identifiers out of this file.** This is a public repository, so
> origin IPs, firewall hostnames and exact allow rules are written here as placeholders
> (`<origin-host>`, `<fw-host>`, `<tunnel-host-ip>`). Put the concrete values in a private
> runbook or the password manager, never in version control.

> Assumption: the app is reachable over a Cloudflare Tunnel; the tunnel host can reach the
> Coolify host at `<origin-host>:3010`.

## 1. Tunnel route

Add an ingress rule on the tunnel host so the public hostname reaches the frontend:

```yaml
# cloudflared config (operator host)
ingress:
  - hostname: jakieszanse.pl
    service: http://<origin-host>:3010
  - service: http_status:404
```

## 2. Router / host firewall (`<fw-host>`)

Allow the tunnel host to reach the Coolify host on 3010 **outbound** (and the matching inbound
on the Coolify host). Example nftables/iptables rule, adapt to the existing `<fw-host>` style:

```sh
# on <fw-host>: allow the tunnel host to reach <origin-host>:3010
nft add rule inet filter output ip daddr <origin-host> tcp dport 3010 accept
```

## 3. Coolify firewall script

In the Coolify host firewall script, allow the tunnel host to the published port:

```sh
# allow the Cloudflare tunnel host to 3010
ufw allow from <tunnel-host-ip> to any port 3010 proto tcp
```

## 4. nginx, CORS and access

- **Real client IP**: `frontend/nginx.conf` already sets
  `real_ip_header CF-Connecting-IP` and passes `X-Forwarded-For`. Restrict `set_real_ip_from`
  to Cloudflare's ranges in production.
- **CORS / links**: set `PUBLIC_URL=https://jakieszanse.pl` in Coolify. The compose maps it to
  `FRONTEND_URL`, which the backend uses for CORS and for verification/reset links.
- **Metrics**: set `METRICS_TOKEN` if Prometheus must scrape. Without it, `/metrics` is disabled
  in production (and nginx also returns 404 for `/api/v1/metrics`).
- **Admin paths**: put importer/admin routes and any future `/metrics` scrape behind
  **Cloudflare Access** (service token or SSO). There are no admin HTTP endpoints today.

## 5. Required production env (Coolify)

`POSTGRES_PASSWORD`, `JWT_SECRET` (32+ chars), `PUBLIC_URL`, and, so verification and password
reset work, `SMTP_HOST/PORT/USER/PASSWORD/FROM`. Optional: `GEMINI_API_KEY`, `GEMINI_MODEL`,
`AI_ENABLED`, `AI_DAILY_USER_BUDGET`, `AI_DAILY_GLOBAL_BUDGET`, `METRICS_TOKEN`,
`SEED_ADMIN_PASSWORD`/`SEED_ADMIN_EMAIL`, `SEED_DEMO_DATA`.

## 6. Backups

Run [`scripts/backup.sh`](../scripts/backup.sh) from a **Coolify scheduled task** (daily). The
`pg_dump` client must match the Postgres major version (the compose stack runs Postgres 16).
Keep dumps off the app volume. Test a restore with [`scripts/restore.sh`](../scripts/restore.sh)
into a disposable database:

```sh
DATABASE_URL=postgres://... ./scripts/restore.sh backups/jakieszanse-YYYYmmdd-HHMMSS.dump.gz
```

## 7. Outside smoke test

Run the smoke test against the public domain from outside the LAN:

```sh
SMOKE_BASE_URL=https://jakieszanse.pl \
SMOKE_API_URL=https://jakieszanse.pl/api/v1 \
SMOKE_EXPECT_METRICS_HIDDEN=1 \
./scripts/smoke.sh
```

It checks health, statistics, coverage, sitemap, robots and the homepage, and (with the flag)
that `/metrics` is not public.

## 8. Pentest

1. Take a fresh backup (step 6) and restore it into a **disposable** database.
2. Point a staging copy of the stack at that database.
3. Run the pentest against staging only, never against production and never with real user
   data. Focus: auth (verification/reset token handling), IDOR on `/users/me/*`, AI prompt
   injection and budget bypass, rate limiting behind the tunnel, and `/metrics`.
4. Fix findings on a branch, re-run the smoke test and CI, then redeploy.

## 9. Rollback

Coolify keeps previous deployments: redeploy the previous image, and if a migration must be
reverted, restore the matching pre-deploy dump into a fresh database and roll `DATABASE_URL`
back to it.
