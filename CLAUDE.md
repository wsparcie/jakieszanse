# CLAUDE.md

## What this is
jakieszanse.pl – a Polish university-admission helper. A NestJS backend (PostgreSQL via Prisma) exposes universities, fields of study, matura statistics, a matura "chances" calculator, rankings/statistics, JWT auth, an AI assistant and an ELA scraper. The frontend is React + Vite; deployment via Docker, Kubernetes, Prometheus/Grafana (`docker-compose.yml`, `k8s/`, `monitoring/`).

## Layout
- `backend/` – NestJS app (`src/<feature>/` modules, `prisma/schema.prisma`, `prisma/seed.ts`)
- `frontend/` – React/Vite app
- `.env.example` – copy to `.env` and fill in

## Install
Requires Node and pnpm.
```
make install            # = cd backend && pnpm install
cd frontend && pnpm install
```

## Run
```
cd backend
pnpm prisma:generate && pnpm prisma:migrate   # needs DATABASE_URL (PostgreSQL)
pnpm start:dev                                # backend
cd ../frontend && pnpm dev                    # frontend
```
Or the whole stack: `docker compose up`.

## Tests
```
make test               # runs all backend tests (Jest + ts-jest)
```
Tests are `*.spec.ts` files next to the code in `backend/src`. Services are unit tested with a mocked `PrismaService` – no database needed. Other scripts: `pnpm test:watch`, `pnpm test:cov` (in `backend/`).

## Code style
TypeScript, 2-space indent, single quotes, no semicolons, trailing commas, Prettier (`pnpm format`) and ESLint (`pnpm lint`). Nest conventions: one module/controller/service per feature, DTOs with class-validator in `dto/`.
