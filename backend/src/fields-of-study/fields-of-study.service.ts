import { Injectable, NotFoundException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { COHORT_SUMMARY, EMPLOYMENT_SUMMARY } from '../prisma/summary-selects'
import { QueryFieldDto } from './dto/query-field.dto'

// Fields with no running programme (only historic ELA data) stay out of lists.
const RUNNING = { programs: { some: { isActive: true } } }

/** Averages weighted by the number of graduates, ignoring programmes without the value. */
function weighted<T>(rows: T[], value: (r: T) => number | null | undefined, weight: (r: T) => number) {
  let sum = 0
  let total = 0
  for (const r of rows) {
    const v = value(r)
    const w = weight(r)
    if (v === null || v === undefined || !w) continue
    sum += v * w
    total += w
  }
  return total ? sum / total : null
}

@Injectable()
export class FieldsOfStudyService {
  constructor(private prisma: PrismaService) {}

  async findAll(query: QueryFieldDto) {
    const { search, level, page = 1, limit = 20 } = query
    const skip = (page - 1) * limit

    const where: any = { isActive: true, ...RUNNING }
    if (search) {
      where.name = { contains: search, mode: 'insensitive' }
    }
    if (level) where.level = level

    const [data, total] = await Promise.all([
      this.prisma.fieldOfStudy.findMany({
        where,
        skip,
        take: limit,
        orderBy: [{ programs: { _count: 'desc' } }, { name: 'asc' }],
        include: {
          _count: { select: { programs: { where: { isActive: true } } } },
        },
      }),
      this.prisma.fieldOfStudy.count({ where }),
    ])

    return { data, total, page, limit, totalPages: Math.ceil(total / limit) }
  }

  async findBySlug(slug: string) {
    const field = await this.prisma.fieldOfStudy.findUnique({
      where: { slug },
      include: {
        programs: {
          where: { isActive: true },
          include: {
            university: {
              select: {
                id: true,
                name: true,
                slug: true,
                shortName: true,
                city: true,
                voivodeship: true,
                type: true,
                logo: true,
              },
            },
            yearlyStats: COHORT_SUMMARY,
            employmentStats: EMPLOYMENT_SUMMARY,
            recruitmentDeadlines: {
              where: { year: { gte: new Date().getFullYear() } },
              orderBy: [{ year: 'asc' }, { phase: 'asc' }],
            },
          },
          orderBy: { university: { name: 'asc' } },
        },
      },
    })

    if (!field)
      throw new NotFoundException(`Field of study '${slug}' not found`)
    return field
  }

  async compare(slugs: string[]) {
    const fields = await Promise.all(slugs.map((slug) => this.findBySlug(slug)))
    return fields
  }

  /**
   * The field across all its programmes, per graduation year: graduates, and pay,
   * unemployment and job search weighted by each programme's graduates.
   */
  async getEmploymentTrends(slug: string) {
    const field = await this.prisma.fieldOfStudy.findUnique({
      where: { slug },
      select: { id: true, name: true },
    })
    if (!field) throw new NotFoundException('Field not found')

    const stats = await this.prisma.employmentStats.findMany({
      where: { program: { fieldId: field.id } },
      orderBy: { year: 'asc' },
    })

    const byYear = new Map<number, typeof stats>()
    for (const s of stats) byYear.set(s.year, [...(byYear.get(s.year) ?? []), s])

    const years = [...byYear.entries()].map(([year, rows]) => {
      const graduates = (r: (typeof rows)[number]) => r.graduatesCount ?? 0
      const longest = Math.max(0, ...rows.map((r) => r.medianSalaryByYear.length))
      return {
        year,
        programs: rows.length,
        graduates: rows.reduce((sum, r) => sum + graduates(r), 0),
        medianSalary: weighted(rows, (r) => r.medianSalary, graduates),
        medianSalaryFirstYear: weighted(rows, (r) => r.medianSalaryFirstYear, graduates),
        relativeWageIndex: weighted(rows, (r) => r.relativeWageIndex, graduates),
        unemploymentRisk: weighted(rows, (r) => r.unemploymentRisk, graduates),
        avgJobSearchTimeMonths: weighted(rows, (r) => r.avgJobSearchTimeMonths, graduates),
        workingInFirstYearPct: weighted(rows, (r) => r.workingInFirstYearPct, graduates),
        hadWorkExperiencePct: weighted(rows, (r) => r.hadWorkExperiencePct, graduates),
        hadStudyExperiencePct: weighted(rows, (r) => r.hadStudyExperiencePct, graduates),
        // Pay in years 1..n after the diploma, as far as ELA has observed this year's graduates
        salaryByYear: Array.from({ length: longest }, (_, i) =>
          weighted(rows, (r) => r.medianSalaryByYear[i], graduates),
        ),
      }
    })

    return { field, years }
  }
}
