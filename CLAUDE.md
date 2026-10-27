# CLAUDE.md

## What this is
jakieszanse.pl – a Polish university-admission helper. A NestJS backend (PostgreSQL via Prisma) exposes universities, fields of study, matura statistics, a matura "chances" calculator, rankings/statistics, news and events, JWT auth, an AI assistant (Gemini) and an importer of ELA open data. The frontend is React + Vite; deployment via Docker, Kubernetes, Prometheus/Grafana (`docker-compose.yml`, `k8s/`, `monitoring/`).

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

## Data
- Real data comes from ELA, Ekonomiczne Losy Absolwentów (https://ela.nauka.gov.pl/pl/experts/source-data): `graduates-major-data.csv` (outcomes per programme and graduation year) and `students-major-data.csv` (cohorts: dropout, diplomas). RAD-on (`radon.nauka.gov.pl/opendata/polon/institutions`) adds current names, cities and websites; its institution `id` equals ELA's `P_UCZELNIA`.
- `backend/src/ela/`: streaming CSV reader, pure mappings (`ela-mapping.ts`, tested), importer, `import.cli.js`. Column meanings are in ELA's `*-dictionary.xlsx`. ELA writes decimals with a comma and shares as 0..100; the database stores shares as fractions.
- One ELA programme id covers both modes, so a programme is unique per `(elaId, mode)`. Re-imports update in place and replace ELA's statistics.
- The backend imports by itself after start when there is no ELA data, then monthly (`ELA_AUTO_IMPORT=true`). Manually: `node dist/ela/import.cli.js [--graduates file --students file --no-radon]`; about 30 s and under 256 MB heap.
- ELA has no thresholds, limits, applicants, deadlines, dormitories, events or matura results: those are sample data from `prisma/seed.ts` (`SEED_DEMO_DATA=false` turns them off), and the UI marks them "dane przykładowe". Hand-made sample programmes are folded into the matching ELA programme on import.

## Frontend style
- 1970s print look from the README's style images: cream paper (`cream-*`), navy (`navy-*`), tomato (`tomato-*`), mustard (`mustard-*`), steel (`steel-*`) and the five stripe colours (`stripe-*`) in `tailwind.config.js`; shared classes (`card`, `btn-*`, `input`, `select`, `table-retro`, `tab`) in `src/index.css`.
- Fonts are self-hosted from Fontsource: Fraunces with the soft axis for headings (`font-display`), DM Sans for text. No Google Fonts requests.
- White text only on `tomato-600` or darker (4.5:1); chart series use `SERIES` in `components/charts/theme.tsx` (validated for contrast and colour blindness on the cream surface).
- Scrolling table wrappers need `relative`: `sr-only` header cells are absolutely positioned and otherwise widen the page.

## Code style
TypeScript, 2-space indent, single quotes, no semicolons, trailing commas, Prettier (`pnpm format`) and ESLint (`pnpm lint`). Nest conventions: one module/controller/service per feature, DTOs with class-validator in `dto/`.
