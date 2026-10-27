import { Injectable, NotFoundException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { COHORT_SUMMARY, EMPLOYMENT_SUMMARY } from '../prisma/summary-selects'
import { QueryUniversityDto } from './dto/query-university.dto'

@Injectable()
export class UniversitiesService {
  constructor(private prisma: PrismaService) {}

  async findAll(query: QueryUniversityDto) {
    const { search, city, voivodeship, type, page = 1, limit = 20 } = query
    const skip = (page - 1) * limit

    // Institutions with only historic ELA data (closed or merged) stay out of the list.
    const where: any = { isActive: true, programs: { some: { isActive: true } } }
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { shortName: { contains: search, mode: 'insensitive' } },
        { city: { contains: search, mode: 'insensitive' } },
      ]
    }
    if (city) where.city = { contains: city, mode: 'insensitive' }
    if (voivodeship) where.voivodeship = voivodeship
    if (type) where.type = type

    const [data, total] = await Promise.all([
      this.prisma.university.findMany({
        where,
        skip,
        take: limit,
        orderBy: [{ programs: { _count: 'desc' } }, { name: 'asc' }],
        select: {
          id: true,
          name: true,
          slug: true,
          shortName: true,
          city: true,
          voivodeship: true,
          type: true,
          website: true,
          logo: true,
          description: true,
          researchCount: true,
          patentCount: true,
          foundedYear: true,
          _count: { select: { programs: { where: { isActive: true } } } },
        },
      }),
      this.prisma.university.count({ where }),
    ])

    return { data, total, page, limit, totalPages: Math.ceil(total / limit) }
  }

  async findBySlug(slug: string) {
    const university = await this.prisma.university.findUnique({
      where: { slug },
      include: {
        programs: {
          where: { isActive: true },
          include: {
            fieldOfStudy: {
              select: {
                id: true,
                name: true,
                slug: true,
                level: true,
                isced: true,
                domain: true,
              },
            },
            yearlyStats: COHORT_SUMMARY,
            employmentStats: EMPLOYMENT_SUMMARY,
            recruitmentDeadlines: {
              where: { year: { gte: new Date().getFullYear() } },
              orderBy: [{ year: 'asc' }, { phase: 'asc' }],
            },
          },
          orderBy: [{ fieldOfStudy: { name: 'asc' } }],
        },
        news: { orderBy: { publishedAt: 'desc' }, take: 5 },
        events: {
          where: { startDate: { gte: new Date() } },
          orderBy: { startDate: 'asc' },
          take: 5,
        },
        dormitories: { orderBy: { name: 'asc' } },
        studentOrgs: { take: 20, orderBy: { name: 'asc' } },
      },
    })

    if (!university)
      throw new NotFoundException(`University with slug '${slug}' not found`)
    return university
  }

  async findById(id: number) {
    const university = await this.prisma.university.findUnique({
      where: { id },
    })
    if (!university) throw new NotFoundException('University not found')
    return university
  }

  async getStats(slug: string) {
    const university = await this.prisma.university.findUnique({
      where: { slug },
      select: { id: true, name: true },
    })
    if (!university) throw new NotFoundException('University not found')

    const programs = await this.prisma.universityProgram.findMany({
      where: { universityId: university.id, isActive: true },
      include: {
        fieldOfStudy: { select: { name: true, level: true } },
        yearlyStats: { orderBy: { year: 'desc' }, take: 1 },
        employmentStats: { orderBy: { year: 'desc' }, take: 1 },
      },
    })

    return { university, programs }
  }

  async getCities() {
    const result = await this.prisma.university.findMany({
      where: { isActive: true, city: { not: '' }, programs: { some: { isActive: true } } },
      select: { city: true },
      distinct: ['city'],
      orderBy: { city: 'asc' },
    })
    return result.map((r) => r.city)
  }

  async getVoivodeships() {
    const result = await this.prisma.university.findMany({
      where: { isActive: true, voivodeship: { not: null }, programs: { some: { isActive: true } } },
      select: { voivodeship: true },
      distinct: ['voivodeship'],
      orderBy: { voivodeship: 'asc' },
    })
    return result.map((r) => r.voivodeship!)
  }
}
