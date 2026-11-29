# jakieszanse-app

---

WEB: jakieszanse.pl

---

TECH STACK: (TypeScript)

backend: Node.js + Nest.js

database: PostgreSQL + Prisma

frontend: React + Next.js

devops: Docker + Kubernetes

profiling: Prometheus + Grafana

AI: Gemini

---

STYLE:

![theme-1](1000251455.jpg)

![theme-2](OIP-3366463764.jpg)

---

DESCRIPTION:

Połączenie funkcjonalności serwisów dostanesie.pl, otouczelnie.pl, studiainzynierskie.info, studiamagisterskie.info, [ela.pl](http://ela.pl). Dostępne jako aplikacja internetowa i mobilna. Skierowane do wszystkich uczniów szkół średnich, którzy chcą wybrać odpowiednią dla siebie uczelnię. Aplikacja rozszerza i ulepsza prezentację uczelni i kierunków studiów przed rozpoczęciem studiów, a także statystyki dotyczące rynku pracy po ukończeniu studiów. Zawiera porównania między tymi samymi kierunkami studiów na różnych uczelniach, wykresy, wskaźniki dropoutu i szanse na ukończenie studiów. Na początek obrabia surowe dane oraz scrapuje “raporty” ze strony https://ela.nauka.gov.pl/ https://ela.nauka.gov.pl/pl/experts/source-data

---

DATABASE:

Instances:

Universities:

- fields of study

Fields of study:

- universities

---

DASHBOARD:

STRONA GŁÓWNA:

- mój kierunek studiów
- moja uczelnia
- aktualności
- wydarzenia
- statystyki

STATYSTYKI:

- uczelnie
- kierunki studiów
- dyplom ukończenia szkoły średniej
- tabela statystyczna
- tabela porównawcza

DYPLOM UKOŃCZENIA SZKOŁY ŚREDNIEJ:

- statystyki
- kalkulator

---

FEATURES:

Matura:

- kalkulator maturalny
- wyniki + centyle + wykresy matur
- absolwenci

Uczelnia:

- kierunki
- aktualności
- wydarzenia
- liczba prac naukowych i patentów
- inteligentny poradnik

przed:

- terminy rekrutacji
- terminy wniosków o akademik
- akademiki
- organizacje studenckie

Kierunek

- uczelnie
- aktualności
- wydarzenia

przed:

- data uruchomienia
- ECTS
- ISCED
- przedmioty maturalne
- progi punktowe
- limity przyjęć
- chętni
- specjalizacje
- liczba absolwentów
- szanse dostania się
- szanse ukończenia (absolwenci/miejsca)
- przykładowe obecne oferty stażu/pracy
- przykładowe stanowiska pracy
- przykładowe organizacje studenckie
- strony dedykowane

po:

- procent absolwentów, którzy mieli doświadczenie studiowania
- ryzyko bezrobocia + względny wskaźnik + dynamika zmian
- średni czas poszukiwania pierwszej pracy + dynamika zmian
- % absolwentów którzy pracowali w pierwszym roku, czas pracy jako % miesięcy przepracowanych po pierwszym roku
- mediana + wykres miesięczne wynagrodzenie + względny wskaźnik + centyle zarobków + dynamika zmian

---

## DANE I ŹRÓDŁA

Dane o absolwentach i studentach pochodzą z **ELA — Ekonomiczne Losy Absolwentów** (MNiSW,
ela.nauka.gov.pl), a nazwy, miasta i strony uczelni z **RAD-on** (radon.nauka.gov.pl). Źródła,
linki i status weryfikacji licencji: [`docs/DATA_SOURCES.md`](docs/DATA_SOURCES.md).

Przy każdym wykresie podajemy źródło i rok danych, a na stronie statystyk pokazujemy pokrycie
(ile kierunków i uczelni ma dane). Braki oznaczamy jako „brak danych”, nie jako zero.

**„Szansa na ukończenie studiów”** to odsetek osób z danego rocznika, które uzyskały dyplom w ciągu
dwóch lat po planowanym terminie (ELA `P_TERMP2_DYP`). To wartość historyczna, nie prognoza dla
konkretnej osoby — pełne wyjaśnienie: strona `/metodologia`.

Progi punktowe, limity miejsc, liczba chętnych, terminy, akademiki, wydarzenia i wyniki matur to
**dane przykładowe** (`SEED_DEMO_DATA`); ELA ich nie publikuje.

## URUCHOMIENIE I KONFIGURACJA

Skopiuj `.env.example` → `.env`. Najważniejsze zmienne:

- `DATABASE_URL`, `JWT_SECRET` (32+ znaków w produkcji).
- `FRONTEND_URL` — publiczny adres (CORS i linki w mailach weryfikacyjnych).
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM` — **wymagane**, żeby działała
  weryfikacja e-mail i reset hasła. Konto jest aktywne dopiero po kliknięciu linku z maila.
  W środowisku lokalnym (`docker compose up`) działa Mailpit: `SMTP_HOST=localhost`, `SMTP_PORT=1025`,
  a wysłane wiadomości i linki weryfikacyjne są widoczne pod `http://localhost:8025`. Bez skonfigurowanego
  SMTP w trybie deweloperskim treść maila (z linkiem) trafia do logu backendu, więc rejestrację,
  weryfikację i `/users/me` można przetestować bez zewnętrznego dostawcy poczty.
- `GEMINI_API_KEY` (+ `GEMINI_MODEL`); `AI_ENABLED=false` to wyłącznik AI; `AI_DAILY_USER_BUDGET`
  i `AI_DAILY_GLOBAL_BUDGET` to dzienne limity tokenów.
- `METRICS_TOKEN` — w produkcji `/metrics` jest wyłączone bez tokena.
- `NEWS_FEEDS` — lista URL kanałów RSS/Atom (oddzielone przecinkami); po zaimportowaniu prawdziwych
  wiadomości przykładowe są ukrywane. `NEWS_AUTO_IMPORT=true` uruchamia import po starcie i codziennie
  (domyślnie wyłączone); ręcznie: `node dist/news/import.cli.js`.

Migrations: `pnpm prisma:migrate:deploy`, dane demo: `pnpm prisma:seed`, import ELA:
`node dist/ela/import.cli.js` (albo automatycznie przez `ELA_AUTO_IMPORT`).

## OPERACJE

- **Backup**: [`scripts/backup.sh`](scripts/backup.sh) — `pg_dump` + gzip + retencja; odtwarzanie:
  [`scripts/restore.sh`](scripts/restore.sh). Uruchamiaj z crona lub zadania Coolify. Konta użytkowników
  i zapisane listy nie da się odtworzyć z ELA.
- **Smoke test**: [`scripts/smoke.sh`](scripts/smoke.sh) — sprawdza health, statystyki, pokrycie, sitemap,
  robots i stronę główną (opcjonalnie że `/metrics` nie jest publiczne).
- **Wdrożenie i ekspozycja**: [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) — trasa tunelu, reguły firewalla,
  CORS/Access, backup, smoke test i pentest.
- **Monitoring**: [`monitoring/prometheus`](monitoring/prometheus) — metryki HTTP, AI i świeżości importu
  ELA oraz alerty (5xx, błędy AI, przestarzały import, zewnętrzna sonda). `docker compose up` uruchamia też
  Alertmanager (`:9093`), blackbox-exporter (`:9115`) i Mailpit (`:8025`, podgląd maili) — Alertmanager wysyła
  alerty na Mailpit w środowisku lokalnym.
- **SEO**: dynamiczny `/sitemap.xml` (kierunki i uczelnie), `robots.txt`, tytuły i opisy stron.
  Statyczne strony (start, listy, matura, metodologia, regulamin…) są prerenderowane po buildzie
  (`frontend/scripts/prerender.mjs`) do osobnych plików HTML z własnym `<title>`, opisem i canonical,
  więc roboty widzą metadane bez uruchamiania JS. Strony szczegółów (kierunek/uczelnia/program) mają
  metadane ustawiane po stronie klienta i są w sitemapie — pełne SSR treści to osobny krok.
- **Mobile/PWA**: strona ma manifest (instalacja jako aplikacja webowa); osobna aplikacja mobilna jest
  w planach.
- **Deployment**: produkcja działa na Coolify ([`docker-compose.coolify.yml`](docker-compose.coolify.yml)).
  Pliki `k8s/` nie są używane (patrz [`k8s/README.md`](k8s/README.md)).
- **Prywatność/regulamin**: `/prywatnosc`, `/regulamin`, `/zastrzezenia`, `/cookies`. Konto można usunąć
  a dane wyeksportować po zalogowaniu (`DELETE /api/v1/users/me`, `GET /api/v1/users/me/export`).
