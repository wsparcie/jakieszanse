import { Injectable } from '@nestjs/common'
import { Prisma } from '@prisma/client'
import { PrismaService } from '../prisma/prisma.service'
import { ProgramSort, QueryProgramsDto } from './dto/query-programs.dto'
import { TtlCache } from '../common/ttl-cache'

/** One programme with its latest graduate outcomes and its latest cohort with a completion rate. */
export interface ProgramRow {
  programId: number
  fieldName: string
  fieldSlug: string
  level: string
  mode: string
  universityName: string
  universitySlug: string
  universityShortName: string | null
  city: string
  voivodeship: string | null
  year: number | null
  graduatesCount: number | null
  medianSalary: number | null
  medianSalaryFirstYear: number | null
  relativeWageIndex: number | null
  unemploymentRisk: number | null
  avgJobSearchTimeMonths: number | null
  cohortYear: number | null
  completionRate: number | null
  dropoutRate: number | null
  pointThreshold: number | null
}

// SQL for each sort key; only these strings ever reach ORDER BY.
const SORT_SQL: Record<ProgramSort, string> = {
  medianSalary: 'e."medianSalary"',
  medianSalaryFirstYear: 'e."medianSalaryFirstYear"',
  relativeWageIndex: 'e."relativeWageIndex"',
  unemploymentRisk: 'e."unemploymentRisk"',
  avgJobSearchTimeMonths: 'e."avgJobSearchTimeMonths"',
  graduatesCount: 'e."graduatesCount"',
  completionRate: 'y."completionRate"',
  dropoutRate: 'y."dropoutRate"',
  fieldName: 'f.name',
  universityName: 'u.name',
}

// Rankings ignore groups this small: one or two graduates swing a median.
const RANKING_MIN_GRADUATES = 30

@Injectable()
export class StatisticsService {
  // ELA publishes about once a year, so aggregates are safe to cache for a few minutes.
  private readonly cache = new TtlCache(10 * 60 * 1000)

  constructor(private prisma: PrismaService) {}

  async getOverview() {
    return this.cache.wrap('overview', async () => {
      const [universities, fieldsOfStudy, programs, latest] = await Promise.all([
        this.prisma.university.count({
          where: { isActive: true, programs: { some: { isActive: true } } },
        }),
        this.prisma.fieldOfStudy.count({
          where: { isActive: true, programs: { some: { isActive: true } } },
        }),
        this.prisma.universityProgram.count({ where: { isActive: true } }),
        this.prisma.employmentStats.aggregate({ _max: { year: true } }),
      ])
      const year = latest._max.year
      const lastYear = year
        ? await this.prisma.employmentStats.aggregate({
            where: { year },
            _sum: { graduatesCount: true },
            _avg: { medianSalary: true },
          })
        : null

      return {
        universities,
        fieldsOfStudy,
        programs,
        latestGraduationYear: year,
        graduatesInLatestYear: lastYear?._sum.graduatesCount ?? null,
        avgMedianSalary: lastYear?._avg.medianSalary ?? null,
      }
    })
  }

  /**
   * Honest coverage: which graduation and admission years have data, and how much of the
   * catalogue actually has outcomes. Students should see where the gaps are.
   */
  async getCoverage() {
    return this.cache.wrap('coverage', async () => {
      const [graduation, admissions, activePrograms, withOutcomes, universities, universitiesWithOutcomes] =
        await Promise.all([
          this.prisma.$queryRaw<{ year: number; programs: number; graduates: number }[]>`
            SELECT year, count(DISTINCT "programId")::int AS programs, sum("graduatesCount")::int AS graduates
            FROM "EmploymentStats" GROUP BY year ORDER BY year DESC`,
          this.prisma.$queryRaw<{ year: number; programs: number; students: number }[]>`
            SELECT year, count(DISTINCT "programId")::int AS programs, sum("enrolledCount")::int AS students
            FROM "ProgramYearlyStats" GROUP BY year ORDER BY year DESC`,
          this.prisma.universityProgram.count({ where: { isActive: true } }),
          this.prisma.$queryRaw<{ count: number }[]>`
            SELECT count(DISTINCT p.id)::int AS count
            FROM "UniversityProgram" p
            JOIN "EmploymentStats" e ON e."programId" = p.id
            WHERE p."isActive"`,
          this.prisma.university.count({ where: { isActive: true, programs: { some: { isActive: true } } } }),
          this.prisma.$queryRaw<{ count: number }[]>`
            SELECT count(DISTINCT u.id)::int AS count
            FROM "University" u
            JOIN "UniversityProgram" p ON p."universityId" = u.id AND p."isActive"
            JOIN "EmploymentStats" e ON e."programId" = p.id`,
        ])

      return {
        source: 'ELA (Ekonomiczne Losy Absolwentów), MNiSW',
        asOf: graduation[0]?.year ?? null,
        graduationYears: graduation,
        admissionYears: admissions,
        programs: { active: activePrograms, withOutcomes: withOutcomes[0]?.count ?? 0 },
        universities: { active: universities, withOutcomes: universitiesWithOutcomes[0]?.count ?? 0 },
      }
    })
  }

  async getTopUniversitiesByResearch(limit = 10) {
    return this.cache.wrap(`research:${limit}`, () =>
      this.prisma.university.findMany({
        where: { isActive: true },
        orderBy: { researchCount: 'desc' },
        take: limit,
        select: {
          id: true,
          name: true,
          slug: true,
          shortName: true,
          city: true,
          researchCount: true,
          patentCount: true,
        },
      }),
    )
  }

  async getTopUniversitiesByEmployment(limit = 10) {
    return this.cache.wrap(`employment-top:${limit}`, async () => {
      const stats = await this.prisma.employmentStats.groupBy({
        by: ['programId'],
        _avg: { medianSalary: true, unemploymentRisk: true },
        orderBy: { _avg: { medianSalary: 'desc' } },
        take: limit * 3,
      })

      const programIds = stats.map((s) => s.programId)
      const programs = await this.prisma.universityProgram.findMany({
        where: { id: { in: programIds } },
        include: {
          university: {
            select: {
              id: true,
              name: true,
              slug: true,
              shortName: true,
              city: true,
            },
          },
          fieldOfStudy: { select: { name: true, slug: true, level: true } },
        },
      })

      return programs.slice(0, limit).map((p) => ({
        ...p,
        avgStats: stats.find((s) => s.programId === p.id)?._avg,
      }))
    })
  }

  /**
   * The statistics table: running programmes with their latest outcomes, filtered, sorted
   * and paged in SQL (there are over ten thousand).
   */
  async getPrograms(query: QueryProgramsDto & { year?: number }) {
    const {
      search,
      level,
      mode,
      voivodeship,
      city,
      subject,
      maxThreshold,
      minGraduates = 0,
      sort = 'medianSalary',
      order = 'desc',
      page = 1,
      limit = 25,
      year,
    } = query

    const conditions: Prisma.Sql[] = [Prisma.sql`p."isActive"`]
    if (search) {
      const like = `%${search}%`
      conditions.push(Prisma.sql`(f.name ILIKE ${like} OR u.name ILIKE ${like} OR u."shortName" ILIKE ${like})`)
    }
    if (level) conditions.push(Prisma.sql`f.level = ${level}::"StudyLevel"`)
    if (mode) conditions.push(Prisma.sql`p.mode = ${mode}::"StudyMode"`)
    if (voivodeship) conditions.push(Prisma.sql`u.voivodeship = ${voivodeship}`)
    if (city) conditions.push(Prisma.sql`u.city = ${city}`)
    if (subject) {
      const like = `%${subject}%`
      conditions.push(
        Prisma.sql`EXISTS (SELECT 1 FROM unnest(p."maturaSubjects") AS subj WHERE subj ILIKE ${like})`,
      )
    }
    if (maxThreshold !== undefined) {
      conditions.push(Prisma.sql`t."pointThreshold" IS NOT NULL AND t."pointThreshold" <= ${maxThreshold}`)
    }
    if (minGraduates > 0) conditions.push(Prisma.sql`e."graduatesCount" >= ${minGraduates}`)
    if (year) conditions.push(Prisma.sql`e.year = ${year}`)
    // Sorting by an outcome only makes sense among programmes that have it.
    if (!['fieldName', 'universityName'].includes(sort)) {
      conditions.push(Prisma.sql`${Prisma.raw(SORT_SQL[sort])} IS NOT NULL`)
    }
    const where = Prisma.join(conditions, ' AND ')

    const from = Prisma.sql`
      FROM "UniversityProgram" p
      JOIN "FieldOfStudy" f ON f.id = p."fieldId"
      JOIN "University" u ON u.id = p."universityId"
      LEFT JOIN LATERAL (
        SELECT * FROM "EmploymentStats" s WHERE s."programId" = p.id ORDER BY s.year DESC LIMIT 1
      ) e ON true
      LEFT JOIN LATERAL (
        SELECT * FROM "ProgramYearlyStats" c
        WHERE c."programId" = p.id AND c."completionRate" IS NOT NULL
        ORDER BY c.year DESC LIMIT 1
      ) y ON true
      LEFT JOIN LATERAL (
        SELECT * FROM "ProgramYearlyStats" th
        WHERE th."programId" = p.id AND th."pointThreshold" IS NOT NULL
        ORDER BY th.year DESC LIMIT 1
      ) t ON true`

    const direction = Prisma.raw(order === 'asc' ? 'ASC' : 'DESC')
    const [rows, count] = await Promise.all([
      this.prisma.$queryRaw<ProgramRow[]>`
        SELECT p.id AS "programId", f.name AS "fieldName", f.slug AS "fieldSlug", f.level::text AS level,
          p.mode::text AS mode, u.name AS "universityName", u.slug AS "universitySlug",
          u."shortName" AS "universityShortName", u.city, u.voivodeship,
          e.year, e."graduatesCount", e."medianSalary", e."medianSalaryFirstYear",
          e."relativeWageIndex", e."unemploymentRisk", e."avgJobSearchTimeMonths",
          y.year AS "cohortYear", y."completionRate", y."dropoutRate",
          t."pointThreshold"
        ${from}
        WHERE ${where}
        ORDER BY ${Prisma.raw(SORT_SQL[sort])} ${direction} NULLS LAST, p.id
        LIMIT ${limit} OFFSET ${(page - 1) * limit}`,
      this.prisma.$queryRaw<{ total: bigint }[]>`SELECT count(*) AS total ${from} WHERE ${where}`,
    ])

    const total = Number(count[0]?.total ?? 0)
    return { data: rows, total, page, limit, totalPages: Math.ceil(total / limit) }
  }

  /** Graduates of the latest graduation year, best paid first. */
  async getSalaryRanking(limit = 20) {
    return this.cache.wrap(`ranking:salary:${limit}`, () => this.ranking('medianSalary', 'desc', limit))
  }

  /** Graduates of the latest graduation year, lowest unemployment risk first. */
  async getEmploymentRanking(limit = 20) {
    return this.cache.wrap(`ranking:employment:${limit}`, () =>
      this.ranking('unemploymentRisk', 'asc', limit),
    )
  }

  /** Highest share of students finishing (within two years after the regular end). */
  async getCompletionRanking(limit = 20) {
    return this.cache.wrap(`ranking:completion:${limit}`, async () => {
      const result = await this.getPrograms({
        sort: 'completionRate',
        order: 'desc',
        limit,
        minGraduates: RANKING_MIN_GRADUATES,
      })
      return result.data
    })
  }

  /** Universities: running programmes, graduates and pay of the latest graduation year. */
  async getUniversityTable(limit = 50) {
    return this.cache.wrap(`university-table:${limit}`, async () => {
      const latest = await this.prisma.employmentStats.aggregate({ _max: { year: true } })
      const year = latest._max.year ?? 0
      return this.prisma.$queryRaw<
        {
          id: number
          name: string
          slug: string
          city: string
          type: string
          programs: number
          graduates: number | null
          medianSalary: number | null
          unemploymentRisk: number | null
        }[]
      >`
        SELECT u.id, u.name, u.slug, u.city, u.type::text AS type,
          count(DISTINCT p.id)::int AS programs,
          sum(e."graduatesCount")::int AS graduates,
          round((sum(e."medianSalary" * e."graduatesCount") / nullif(sum(e."graduatesCount") FILTER (WHERE e."medianSalary" IS NOT NULL), 0))::numeric, 0)::float AS "medianSalary",
          (sum(e."unemploymentRisk" * e."graduatesCount") / nullif(sum(e."graduatesCount") FILTER (WHERE e."unemploymentRisk" IS NOT NULL), 0))::float AS "unemploymentRisk"
        FROM "University" u
        JOIN "UniversityProgram" p ON p."universityId" = u.id AND p."isActive"
        LEFT JOIN "EmploymentStats" e ON e."programId" = p.id AND e.year = ${year}
        GROUP BY u.id
        HAVING sum(e."graduatesCount") >= ${RANKING_MIN_GRADUATES * 10}
        ORDER BY graduates DESC NULLS LAST
        LIMIT ${limit}`
    })
  }

  async comparePrograms(programIds: number[]) {
    return this.prisma.universityProgram.findMany({
      where: { id: { in: programIds } },
      include: {
        university: {
          select: { name: true, slug: true, shortName: true, city: true },
        },
        fieldOfStudy: { select: { name: true, slug: true, level: true } },
        yearlyStats: { orderBy: { year: 'desc' }, take: 8 },
        employmentStats: { orderBy: { year: 'desc' }, take: 11 },
        recruitmentDeadlines: {
          where: { year: { gte: new Date().getFullYear() } },
          orderBy: [{ year: 'asc' }, { phase: 'asc' }],
        },
      },
    })
  }

  private async ranking(sort: ProgramSort, order: 'asc' | 'desc', limit: number) {
    const latest = await this.prisma.employmentStats.aggregate({ _max: { year: true } })
    const result = await this.getPrograms({
      sort,
      order,
      limit,
      minGraduates: RANKING_MIN_GRADUATES,
      year: latest._max.year ?? undefined,
    })
    return result.data
  }
}
