import { StudyLevel, StudyMode, UniversityType } from '@prisma/client'

/*
 * Pure mapping from ELA (Ekonomiczne Losy Absolwentów, https://ela.nauka.gov.pl) source-data
 * rows to this app's model. Column meanings come from the dictionaries published next to the
 * CSV files ("*-dictionary.xlsx"). ELA writes decimals with a comma and shares as 0..100;
 * the app stores shares as fractions (0.05 = 5 %).
 */

export const ELA_DATA_URL = 'https://ela.nauka.gov.pl/sla-server/v6.0/dataExperts'
export const GRADUATES_CSV = `${ELA_DATA_URL}/graduates/graduates-major-data.csv`
export const STUDENTS_CSV = `${ELA_DATA_URL}/students/students-major-data.csv`

export const LEVELS: Record<string, StudyLevel> = {
  '1': StudyLevel.BACHELOR,
  '2': StudyLevel.MASTER,
  JM: StudyLevel.UNIFIED,
}

export const MODES: Record<string, StudyMode> = {
  S: StudyMode.STATIONARY,
  N: StudyMode.EXTRAMURAL,
}

// TERYT voivodeship codes used by ELA's P_WOJ
export const VOIVODESHIPS: Record<number, string> = {
  2: 'dolnośląskie',
  4: 'kujawsko-pomorskie',
  6: 'lubelskie',
  8: 'lubuskie',
  10: 'łódzkie',
  12: 'małopolskie',
  14: 'mazowieckie',
  16: 'opolskie',
  18: 'podkarpackie',
  20: 'podlaskie',
  22: 'pomorskie',
  24: 'śląskie',
  26: 'świętokrzyskie',
  28: 'warmińsko-mazurskie',
  30: 'wielkopolskie',
  32: 'zachodniopomorskie',
}

/** "5803,67" -> 5803.67, "" -> null */
export function num(value: string | undefined): number | null {
  if (value === undefined) return null
  const text = value.trim().replace(/\s/g, '').replace(',', '.')
  if (!text) return null
  const n = Number(text)
  return Number.isFinite(n) ? n : null
}

/** "12,5" (per cent) -> 0.125. Shares outside 0..100 % are impossible and become null. */
export function share(value: string | undefined): number | null {
  const n = num(value)
  if (n === null || n < 0 || n > 100) return null
  return Math.round(n * 10) / 1000
}

export function int(value: string | undefined): number | null {
  const n = num(value)
  return n === null ? null : Math.round(n)
}

/** A count of people; negative values are impossible and become null. */
export function count(value: string | undefined): number | null {
  const n = int(value)
  return n !== null && n < 0 ? null : n
}

/** A monthly salary in PLN; negative or absurd values are impossible and become null. */
export function salary(value: string | undefined): number | null {
  const n = num(value)
  return n !== null && (n < 0 || n > 1_000_000) ? null : n
}

/** Collapses whitespace, including the non-breaking spaces ELA uses in unit names. */
export function cleanText(value: string | undefined): string {
  return (value ?? '').replace(/[\s ]+/g, ' ').trim()
}

const DIACRITICS: Record<string, string> = {
  ą: 'a',
  ć: 'c',
  ę: 'e',
  ł: 'l',
  ń: 'n',
  ó: 'o',
  ś: 's',
  ź: 'z',
  ż: 'z',
}

export function slugify(text: string): string {
  return cleanText(text)
    .toLowerCase()
    .replace(/[ąćęłńóśźż]/g, (c) => DIACRITICS[c])
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
}

const LEVEL_SLUG: Record<StudyLevel, string> = {
  BACHELOR: 'i-stopien',
  MASTER: 'ii-stopien',
  UNIFIED: 'jednolite',
  PHD: 'doktorat',
  POSTGRADUATE: 'podyplomowe',
}

/** A field of study is one name at one level: "Informatyka" first and second cycle differ. */
export function fieldKey(name: string, level: StudyLevel): string {
  return `${cleanText(name).toLowerCase()}|${level}`
}

export function fieldSlug(name: string, level: StudyLevel): string {
  return `${slugify(name)}-${LEVEL_SLUG[level]}`
}

/** Returns `base`, or `base-2`, `base-3`... when taken, and marks the result as taken. */
export function uniqueSlug(base: string, taken: Set<string>): string {
  let slug = base || 'bez-nazwy'
  for (let i = 2; taken.has(slug); i++) slug = `${base}-${i}`
  taken.add(slug)
  return slug
}

/** ELA uses one programme id for both modes of study, so a programme is an id and a mode. */
export function programKey(p: { elaId: number; mode: StudyMode }): string {
  return `${p.elaId}:${p.mode}`
}

/** "http://www.uj.edu.pl/" -> "uj.edu.pl", to recognise the same institution by its website. */
export function websiteHost(url: string | null | undefined): string | null {
  if (!url) return null
  try {
    return new URL(/^https?:\/\//i.test(url) ? url : `https://${url}`).hostname.replace(/^www\./, '')
  } catch {
    return null
  }
}

export interface ElaProgram {
  elaId: number
  universityElaId: number
  universityName: string
  universityShortName: string
  name: string
  level: StudyLevel
  mode: StudyMode
  profile: string | null
  unitName: string | null
  domain: string | null
  semesters: number | null
  specialization: string | null
  voivodeshipCode: number | null
}

/** The programme a row describes; the two ELA files name a few columns differently. */
export function programFromRow(row: Record<string, string>): ElaProgram | null {
  const elaId = int(row.P_KIERUNEK_ID)
  const universityElaId = int(row.P_UCZELNIA ?? row.P_UCZELNIA_ID)
  const level = LEVELS[cleanText(row.P_POZIOM)]
  const mode = MODES[cleanText(row.P_FORMA)]
  const name = cleanText(row.P_KIERUNEK_NAZWA)
  if (!elaId || !universityElaId || !level || !mode || !name) return null

  return {
    elaId,
    universityElaId,
    universityName: cleanText(row.P_NAZWA_UCZELNI),
    universityShortName: cleanText(row.P_UCZELNIA_SKROT),
    name,
    level,
    mode,
    profile: cleanText(row.P_PROFIL) || null,
    unitName: cleanText(row.P_NAZWA_JEDN) || null,
    domain: cleanText(row.P_DZIEDZINA ?? row.P_DZIEDZINA_NEW) || null,
    semesters: int(row.P_N_SEMESTR ?? row.P_NSEMESTR),
    specialization: cleanText(row.P_SPEC_NAZWA) || null,
    voivodeshipCode: int(row.P_WOJ),
  }
}

export interface ElaEmployment {
  year: number
  graduatesCount: number | null
  unemploymentRisk: number | null
  relativeUnemploymentIndex: number | null
  avgJobSearchTimeMonths: number | null
  workingInFirstYearPct: number | null
  workTimePercent: number | null
  medianSalary: number | null
  medianSalaryFirstYear: number | null
  relativeWageIndex: number | null
  salaryQ1: number | null
  salaryQ2: number | null
  salaryQ3: number | null
  salaryQ4: number | null
  medianSalaryByYear: number[]
  unemploymentRiskByYear: number[]
  hadWorkExperiencePct: number | null
  hadStudyExperiencePct: number | null
}

/** Graduates file row (one programme, one graduation year) -> EmploymentStats values. */
export function employmentFromRow(row: Record<string, string>): ElaEmployment | null {
  const year = int(row.P_ROKDYP)
  if (!year) return null
  return {
    year,
    graduatesCount: count(row.P_N),
    unemploymentRisk: share(row.P_PROC_MIES_BEZR),
    relativeUnemploymentIndex: num(row.P_WWB),
    avgJobSearchTimeMonths: num(row.P_CZAS_PRACA),
    workingInFirstYearPct: share(row.P_CZY_PRACA_P1),
    workTimePercent: share(row.P_PROC_MIES_PRACA_P1),
    medianSalary: salary(row.P_ME_ZAR),
    medianSalaryFirstYear: salary(row.P_ME_ZAR_P1),
    relativeWageIndex: num(row.P_WWZ),
    salaryQ1: salary(row.P_ZAR_Q1),
    salaryQ2: salary(row.P_ZAR_Q2),
    salaryQ3: salary(row.P_ZAR_Q3),
    salaryQ4: salary(row.P_ZAR_Q4),
    // Years after the diploma that ELA has observed so far; stops at the first gap.
    medianSalaryByYear: series(row, 'P_ME_ZAR_P', salary),
    unemploymentRiskByYear: series(row, 'P_PROC_MIES_BEZR_P', share),
    hadWorkExperiencePct: share(row.P_PROC_DOSW),
    hadStudyExperiencePct: share(row.P_PROC_STUDIA),
  }
}

export interface ElaCohort {
  year: number
  enrolledCount: number | null
  dropoutsCount: number | null
  dropoutRate: number | null
  onTimeRate: number | null
  completionRate: number | null
}

/** Students file row (one programme, one starting year) -> ProgramYearlyStats values. */
export function cohortFromRow(row: Record<string, string>): ElaCohort | null {
  const year = int(row.P_ROK_OD)
  if (!year) return null
  return {
    year,
    enrolledCount: count(row.P_N),
    dropoutsCount: count(row.P_N_DROPOUT),
    dropoutRate: share(row.P_PROC_DROPOUT),
    onTimeRate: share(row.P_TERM_DYP),
    completionRate: share(row.P_TERMP2_DYP),
  }
}

function series(
  row: Record<string, string>,
  prefix: string,
  parse: (value: string | undefined) => number | null,
): number[] {
  const values: number[] = []
  for (let i = 1; i <= 5; i++) {
    const value = parse(row[`${prefix}${i}`])
    if (value === null) break
    values.push(value)
  }
  return values
}

/** RAD-on "iKindName" plus the supervising ministry -> UniversityType. */
export function universityType(kind: string, supervisor: string): UniversityType {
  const k = kind.toLowerCase()
  const s = supervisor.toLowerCase()
  if (s.includes('obrony narodowej') || s.includes('spraw wewnętrznych')) {
    return UniversityType.MILITARY
  }
  if (k.includes('kościel')) return UniversityType.CHURCH
  if (k.includes('niepubliczn')) return UniversityType.PRIVATE
  return UniversityType.PUBLIC
}

/** Year-on-year change of the latest value against the previous year's, or null. */
export function change(current: number | null, previous: number | null, relative: boolean) {
  if (current === null || previous === null) return null
  if (!relative) return Math.round((current - previous) * 10000) / 10000
  return previous === 0 ? null : Math.round((current / previous - 1) * 10000) / 10000
}
