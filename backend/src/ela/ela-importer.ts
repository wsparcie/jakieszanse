import { createReadStream } from 'fs'
import { Readable } from 'stream'
import { Prisma, PrismaClient, StudyLevel } from '@prisma/client'
import { readCsv } from './csv'
import {
  ElaCohort,
  ElaEmployment,
  ElaProgram,
  GRADUATES_CSV,
  STUDENTS_CSV,
  VOIVODESHIPS,
  change,
  cohortFromRow,
  employmentFromRow,
  fieldKey,
  fieldSlug,
  programFromRow,
  programKey,
  slugify,
  uniqueSlug,
  universityType,
  websiteHost,
} from './ela-mapping'
import { RadonInstitution, fetchRadonInstitutions } from './radon'

export interface ElaImportOptions {
  /** URL or local path of graduates-major-data.csv */
  graduates?: string
  /** URL or local path of students-major-data.csv */
  students?: string
  /** Look up current names, cities, addresses and websites in RAD-on (default true). */
  radon?: boolean
}

export interface ElaImportSummary {
  universities: number
  fields: number
  programs: number
  activePrograms: number
  employmentRows: number
  cohortRows: number
  mergedSamplePrograms: number
  // Data quality: rows and values that were dropped or collapsed rather than stored.
  quality: {
    malformedRows: number
    duplicateRows: number
    unmatchedPrograms: number
  }
}

// Columns ELA does not publish. Rows may hold sample values; an import keeps them.
const SAMPLE_COLUMNS = ['pointThreshold', 'acceptanceLimit', 'applicantsCount', 'acceptanceRate'] as const

const BATCH = 1000

/**
 * Loads ELA's "source data" files into the database: universities, fields of study,
 * programmes, graduates' outcomes per graduation year and students' outcomes per starting
 * year. Programmes are matched by ELA id and mode, so a re-import updates in place.
 * Statistics of ELA programmes are replaced on every run.
 */
export class ElaImporter {
  constructor(
    private readonly prisma: PrismaClient,
    private readonly log: (message: string) => void = console.log,
  ) {}

  async run(options: ElaImportOptions = {}): Promise<ElaImportSummary> {
    // All maps are keyed by programKey(): ELA id plus mode.
    const programs = new Map<string, ElaProgram>()
    const latestYear = new Map<string, number>()
    const employment = new Map<string, ElaEmployment[]>()
    const cohorts = new Map<string, ElaCohort[]>()

    // 1. Read both files. A programme's details come from its most recent row.
    let rows = 0
    let malformed = 0
    let duplicates = 0
    for await (const row of readCsv(await open(options.graduates ?? GRADUATES_CSV))) {
      rows++
      const program = programFromRow(row)
      const stats = employmentFromRow(row)
      if (!program || !stats) {
        malformed++
        continue
      }
      const key = remember(programs, latestYear, program, stats.year)
      duplicates += addYear(employment, key, stats, (s) => s.graduatesCount ?? 0)
    }
    this.log(`ELA graduates: ${rows} rows, ${programs.size} programmes`)

    rows = 0
    for await (const row of readCsv(await open(options.students ?? STUDENTS_CSV))) {
      rows++
      const program = programFromRow(row)
      const stats = cohortFromRow(row)
      if (!program || !stats) {
        malformed++
        continue
      }
      const key = remember(programs, latestYear, program, stats.year)
      duplicates += addYear(cohorts, key, stats, (s) => s.enrolledCount ?? 0)
    }
    this.log(`ELA students: ${rows} rows, ${programs.size} programmes in total`)
    if (programs.size === 0) throw new Error('No ELA programmes read; is the file format unchanged?')

    let radon = new Map<number, RadonInstitution>()
    if (options.radon !== false) {
      try {
        radon = await fetchRadonInstitutions(this.log)
      } catch (error) {
        this.log(`RAD-on unavailable (${(error as Error).message}); continuing without cities`)
      }
    }

    // 2. Universities, fields, programmes.
    const universityIds = await this.importUniversities(programs, radon)
    const fieldIds = await this.importFields(programs)

    // Active: graduates or new students in the last three years of data.
    const newest = Math.max(...latestYear.values())
    const isActive = (key: string) => (latestYear.get(key) ?? 0) >= newest - 2
    const { ids: programIds, unmatched } = await this.importPrograms(programs, universityIds, fieldIds, isActive)

    // 3. Statistics.
    const employmentRows = await this.importEmployment(employment, programIds)
    const cohortRows = await this.importCohorts(cohorts, programIds)
    const merged = await this.mergeSamplePrograms(employment, programIds)

    const summary: ElaImportSummary = {
      universities: universityIds.size,
      fields: new Set(fieldIds.values()).size,
      programs: programIds.size,
      activePrograms: [...programs.keys()].filter(isActive).length,
      employmentRows,
      cohortRows,
      mergedSamplePrograms: merged,
      quality: { malformedRows: malformed, duplicateRows: duplicates, unmatchedPrograms: unmatched },
    }
    this.log(`ELA import done: ${JSON.stringify(summary)}`)
    if (malformed || duplicates || unmatched) {
      this.log(
        `Data quality: ${malformed} malformed rows skipped, ${duplicates} duplicate rows collapsed, ` +
          `${unmatched} programmes with no matching university or field`,
      )
    }
    return summary
  }

  /**
   * ELA university id -> University.id. Rows made by hand are adopted when the name, the
   * short name or the website matches. RAD-on supplies the current name: ELA keeps the name
   * from the time of graduation, e.g. "Państwowa Wyższa Szkoła Zawodowa" before a rename.
   */
  private async importUniversities(
    programs: Map<string, ElaProgram>,
    radon: Map<number, RadonInstitution>,
  ) {
    const elaUniversities = new Map<number, { name: string; woj: Map<number, number> }>()
    for (const p of programs.values()) {
      const u = elaUniversities.get(p.universityElaId) ?? { name: p.universityName, woj: new Map() }
      if (p.voivodeshipCode) u.woj.set(p.voivodeshipCode, (u.woj.get(p.voivodeshipCode) ?? 0) + 1)
      elaUniversities.set(p.universityElaId, u)
    }

    const existing = await this.prisma.university.findMany()
    const byElaId = new Map(existing.filter((u) => u.elaId).map((u) => [u.elaId!, u]))
    const unclaimed = existing.filter((u) => !u.elaId)
    const slugs = new Set(existing.map((u) => u.slug))
    const ids = new Map<number, number>()

    for (const [elaId, u] of elaUniversities) {
      const r = radon.get(elaId)
      const woj = [...u.woj.entries()].sort((a, b) => b[1] - a[1])[0]?.[0]
      const name = r?.name || u.name || `Uczelnia ${elaId}`
      const data = {
        elaId,
        name,
        voivodeship: r?.voivodeship || (woj ? VOIVODESHIPS[woj] : null) || null,
        ...(r && {
          city: r.city,
          type: universityType(r.kind, r.supervisor),
          website: r.website,
          address: r.address,
          phone: r.phone,
          email: r.email,
        }),
      }

      const names = [name, u.name].map((n) => n.toLowerCase())
      const host = websiteHost(r?.website)
      const current =
        byElaId.get(elaId) ??
        unclaimed.find(
          (x) =>
            names.includes(x.name.toLowerCase()) ||
            (host !== null && websiteHost(x.website) === host),
        )
      if (current) {
        unclaimed.splice(unclaimed.indexOf(current), 1)
        await this.prisma.university.update({ where: { id: current.id }, data })
        ids.set(elaId, current.id)
      } else {
        const created = await this.prisma.university.create({
          data: { ...data, city: r?.city ?? '', slug: uniqueSlug(slugify(name), slugs) },
        })
        ids.set(elaId, created.id)
      }
    }
    this.log(`Universities: ${ids.size}`)
    return ids
  }

  /** fieldKey(name, level) -> FieldOfStudy.id */
  private async importFields(programs: Map<string, ElaProgram>) {
    const wanted = new Map<string, { name: string; level: StudyLevel; domain: string | null }>()
    for (const p of programs.values()) {
      const key = fieldKey(p.name, p.level)
      if (!wanted.has(key)) wanted.set(key, { name: p.name, level: p.level, domain: p.domain })
    }

    const existing = await this.prisma.fieldOfStudy.findMany()
    const ids = new Map(existing.map((f) => [fieldKey(f.name, f.level), f.id]))
    const slugs = new Set(existing.map((f) => f.slug))
    const missing = [...wanted.entries()].filter(([key]) => !ids.has(key))

    for (let i = 0; i < missing.length; i += BATCH) {
      await this.prisma.fieldOfStudy.createMany({
        data: missing.slice(i, i + BATCH).map(([, f]) => ({
          name: f.name,
          level: f.level,
          domain: f.domain,
          slug: uniqueSlug(fieldSlug(f.name, f.level), slugs),
        })),
      })
    }
    // Existing fields (hand-made ones included) get the ELA domain when they have none.
    for (const f of existing.filter((f) => !f.domain)) {
      const domain = wanted.get(fieldKey(f.name, f.level))?.domain
      if (domain) await this.prisma.fieldOfStudy.update({ where: { id: f.id }, data: { domain } })
    }

    for (const f of await this.prisma.fieldOfStudy.findMany({
      select: { id: true, name: true, level: true },
    })) {
      ids.set(fieldKey(f.name, f.level), f.id)
    }
    this.log(`Fields of study: ${wanted.size} in ELA, ${missing.length} new`)
    return ids
  }

  /** programKey -> UniversityProgram.id, plus how many keys had no university or field. */
  private async importPrograms(
    programs: Map<string, ElaProgram>,
    universityIds: Map<number, number>,
    fieldIds: Map<string, number>,
    isActive: (key: string) => boolean,
  ) {
    let unmatched = 0
    const data = [...programs.entries()].map(([key, p]) => {
      const universityId = universityIds.get(p.universityElaId)
      const fieldId = fieldIds.get(fieldKey(p.name, p.level))
      if (universityId === undefined || fieldId === undefined) {
        unmatched++
        this.log(`Unmatched programme ${key}: university=${p.universityElaId} field=${p.name}`)
      }
      return {
        key,
        row: {
          elaId: p.elaId,
          mode: p.mode,
          universityId: universityId!,
          fieldId: fieldId!,
          unitName: p.unitName,
          profile: p.profile,
          durationSemesters: p.semesters,
          specializations: p.specialization ? [p.specialization] : [],
          isActive: isActive(key),
        },
      }
    })
    const valid = data.filter((p) => p.row.universityId !== undefined && p.row.fieldId !== undefined)

    const existing = new Set(
      (
        await this.prisma.universityProgram.findMany({
          where: { elaId: { not: null } },
          select: { elaId: true, mode: true },
        })
      ).map((p) => programKey({ elaId: p.elaId!, mode: p.mode })),
    )
    const fresh = valid.filter((p) => !existing.has(p.key))
    for (let i = 0; i < fresh.length; i += BATCH) {
      await this.prisma.universityProgram.createMany({ data: fresh.slice(i, i + BATCH).map((p) => p.row) })
    }
    const known = valid.filter((p) => existing.has(p.key))
    for (let i = 0; i < known.length; i += 200) {
      await this.prisma.$transaction(
        known.slice(i, i + 200).map(({ row: { elaId, mode, ...rest } }) =>
          this.prisma.universityProgram.update({ where: { elaId_mode: { elaId, mode } }, data: rest }),
        ),
      )
    }

    const ids = new Map<string, number>()
    for (const p of await this.prisma.universityProgram.findMany({
      where: { elaId: { not: null } },
      select: { id: true, elaId: true, mode: true },
    })) {
      ids.set(programKey({ elaId: p.elaId!, mode: p.mode }), p.id)
    }
    this.log(`Programmes: ${fresh.length} new, ${known.length} updated, ${unmatched} unmatched`)
    return { ids, unmatched }
  }

  private async importEmployment(
    employment: Map<string, ElaEmployment[]>,
    programIds: Map<string, number>,
  ) {
    const rows: Prisma.EmploymentStatsCreateManyInput[] = []
    for (const [key, years] of employment) {
      const programId = programIds.get(key)
      if (!programId) continue
      years.sort((a, b) => a.year - b.year)
      years.forEach((stats, i) => {
        const previous = years[i - 1]?.year === stats.year - 1 ? years[i - 1] : undefined
        rows.push({
          programId,
          ...stats,
          // First-year pay compares graduation years fairly: later years are observed less long.
          salaryDynamics: change(stats.medianSalaryFirstYear, previous?.medianSalaryFirstYear ?? null, true),
          unemploymentDynamics: change(stats.unemploymentRisk, previous?.unemploymentRisk ?? null, false),
          avgJobSearchTimeDynamics: change(
            stats.avgJobSearchTimeMonths,
            previous?.avgJobSearchTimeMonths ?? null,
            false,
          ),
        })
      })
    }

    await this.prisma.employmentStats.deleteMany({ where: { program: { elaId: { not: null } } } })
    for (let i = 0; i < rows.length; i += BATCH) {
      await this.prisma.employmentStats.createMany({ data: rows.slice(i, i + BATCH) })
    }
    this.log(`Employment rows: ${rows.length}`)
    return rows.length
  }

  private async importCohorts(cohorts: Map<string, ElaCohort[]>, programIds: Map<string, number>) {
    // Sample columns (thresholds and the like) survive the replacement of ELA's columns.
    const kept = new Map<string, Partial<Record<(typeof SAMPLE_COLUMNS)[number], number | null>>>()
    for (const row of await this.prisma.programYearlyStats.findMany({
      where: {
        program: { elaId: { not: null } },
        OR: SAMPLE_COLUMNS.map((c) => ({ [c]: { not: null } })),
      },
    })) {
      kept.set(`${row.programId}|${row.year}`, Object.fromEntries(SAMPLE_COLUMNS.map((c) => [c, row[c]])))
    }

    const rows: Prisma.ProgramYearlyStatsCreateManyInput[] = []
    for (const [key, years] of cohorts) {
      const programId = programIds.get(key)
      if (!programId) continue
      for (const stats of years) {
        const id = `${programId}|${stats.year}`
        rows.push({ programId, ...stats, ...kept.get(id) })
        kept.delete(id)
      }
    }
    for (const [id, sample] of kept) {
      const [programId, year] = id.split('|').map(Number)
      rows.push({ programId, year, ...sample })
    }

    await this.prisma.programYearlyStats.deleteMany({ where: { program: { elaId: { not: null } } } })
    for (let i = 0; i < rows.length; i += BATCH) {
      await this.prisma.programYearlyStats.createMany({ data: rows.slice(i, i + BATCH) })
    }
    this.log(`Cohort rows: ${rows.length}`)
    return rows.length
  }

  /**
   * Hand-made (sample) programmes are folded into the matching ELA programme: same
   * university, field and mode, the largest one when there are several. Their thresholds,
   * limits, matura subjects and deadlines move over; their made-up outcomes are dropped.
   */
  private async mergeSamplePrograms(
    employment: Map<string, ElaEmployment[]>,
    programIds: Map<string, number>,
  ) {
    // Graduates in the programme's most recent year
    const size = new Map<number, number>()
    for (const [key, years] of employment) {
      const programId = programIds.get(key)
      const latest = years.reduce((a, b) => (b.year > a.year ? b : a))
      if (programId) size.set(programId, latest.graduatesCount ?? 0)
    }

    const samples = await this.prisma.universityProgram.findMany({
      where: { elaId: null },
      include: { yearlyStats: true },
    })
    let merged = 0
    for (const sample of samples) {
      const candidates = await this.prisma.universityProgram.findMany({
        where: {
          elaId: { not: null },
          universityId: sample.universityId,
          fieldId: sample.fieldId,
          mode: sample.mode,
        },
      })
      // A running programme first, then the one with most recent graduates
      const target = candidates.sort(
        (a, b) => Number(b.isActive) - Number(a.isActive) || (size.get(b.id) ?? 0) - (size.get(a.id) ?? 0),
      )[0]
      if (!target) {
        this.log(`Sample programme ${sample.id} has no ELA match; left as it is`)
        continue
      }

      await this.prisma.$transaction(async (tx) => {
        await tx.universityProgram.update({
          where: { id: target.id },
          data: {
            maturaSubjects: target.maturaSubjects.length ? undefined : sample.maturaSubjects,
            specializations: target.specializations.length ? undefined : sample.specializations,
            ects: target.ects ?? sample.ects,
            programUrl: target.programUrl ?? sample.programUrl,
            startDate: target.startDate ?? sample.startDate,
          },
        })
        for (const row of sample.yearlyStats) {
          const values = Object.fromEntries(SAMPLE_COLUMNS.map((c) => [c, row[c]]))
          if (Object.values(values).every((v) => v === null)) continue
          await tx.programYearlyStats.upsert({
            where: { programId_year: { programId: target.id, year: row.year } },
            update: values,
            create: { programId: target.id, year: row.year, ...values },
          })
        }
        await tx.recruitmentDeadline.updateMany({
          where: { programId: sample.id },
          data: { programId: target.id },
        })
        await tx.universityProgram.delete({ where: { id: sample.id } })
      })
      merged++
    }
    if (samples.length) this.log(`Sample programmes merged: ${merged} of ${samples.length}`)
    return merged
  }
}

// Details recent rows often leave empty: since 2020 ELA rarely names the faculty.
const DETAILS = ['unitName', 'profile', 'domain', 'semesters', 'specialization'] as const

/** Keeps the programme details from its most recent row, gaps filled from older rows. */
export function remember(
  programs: Map<string, ElaProgram>,
  latestYear: Map<string, number>,
  program: ElaProgram,
  year: number,
) {
  const key = programKey(program)
  const known = programs.get(key)
  const newer = year >= (latestYear.get(key) ?? 0)
  const [primary, fallback] = newer || !known ? [program, known] : [known, program]
  const merged = { ...primary }
  for (const detail of DETAILS) {
    if (merged[detail] === null && fallback) (merged as any)[detail] = fallback[detail]
  }
  programs.set(key, merged)
  if (newer) latestYear.set(key, year)
  return key
}

/** One row per programme and year; a duplicate keeps the larger group. Returns 1 for a duplicate. */
export function addYear<T extends { year: number }>(
  target: Map<string, T[]>,
  key: string,
  stats: T,
  weight: (s: T) => number,
) {
  const years = target.get(key) ?? []
  const i = years.findIndex((y) => y.year === stats.year)
  if (i < 0) {
    years.push(stats)
    target.set(key, years)
    return 0
  }
  if (weight(stats) > weight(years[i])) years[i] = stats
  target.set(key, years)
  return 1
}

async function open(source: string): Promise<Readable> {
  if (!/^https?:\/\//.test(source)) return createReadStream(source)
  const response = await fetch(source, { signal: AbortSignal.timeout(15 * 60_000) })
  if (!response.ok || !response.body) throw new Error(`${source}: HTTP ${response.status}`)
  return Readable.fromWeb(response.body as any)
}
