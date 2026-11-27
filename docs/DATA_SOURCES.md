# Data sources and licences

This file records where the app's data comes from and what we know about its terms.
It is a checklist for a human to verify before any redistribution — it is not legal advice.

## ELA — Ekonomiczne Losy Absolwentów

- Publisher: Ministerstwo Nauki i Szkolnictwa Wyższego (MNiSW).
- Site: https://ela.nauka.gov.pl
- Source files we import (the "Strefa eksperta" / source data section):
  - graduates: https://ela.nauka.gov.pl/sla-server/v6.0/dataExperts/graduates/graduates-major-data.csv
  - students: https://ela.nauka.gov.pl/sla-server/v6.0/dataExperts/students/students-major-data.csv
- Column meanings: `*-dictionary.xlsx` published next to the CSV files.
- What we use: graduate outcomes (earnings, unemployment, job-search time) and cohort outcomes
  (dropout, completion), per programme and year.
- Licence: MNiSW publishes this data on **dane.gov.pl** as dataset **2887 "Absolwenci uczelni w
  Polsce"** under **CC0 1.0** (public domain; no attribution required).
  https://dane.gov.pl/pl/dataset/2887
  We import the equivalent files from ELA's "Strefa eksperta"; when republishing the raw files,
  re-check that the ELA endpoint carries the same terms. We credit ELA/MNiSW regardless.

## RAD-on / POL-on

- Publisher: Ośrodek Przetwarzania Informacji – Państwowy Instytut Badawczy (OPI PIB).
- Site: https://radon.nauka.gov.pl
- Endpoint: https://radon.nauka.gov.pl/opendata/polon/institutions
- What we use: current institution name, city, address, website, phone, e-mail, type.
- Licence: the POL-on institution register is published on **dane.gov.pl** as **"Instytucje
  systemu szkolnictwa wyższego i nauki w Polsce"** under **CC0 1.0**. Re-check the RAD-on endpoint
  terms when the publication changes; we credit RAD-on/OPI PIB.

## Matura statistics

- The matura results in `prisma/seed.ts` are **sample data**, not an official CKE dataset.
  If real results are added, credit CKE (cke.gov.pl) and confirm its terms.

## Sample data (not from ELA)

Thresholds, admission limits, applicants, recruitment deadlines, dormitories, events, student
organisations and matura results are sample data (`SEED_DEMO_DATA`). They are marked in the UI and
must not be presented as official.

## Attribution shown in the app

The footer and every chart credit ELA (and RAD-on for universities) and show the "as of" year.
