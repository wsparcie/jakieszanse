import { Injectable, NotFoundException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { QueryUniversityDto } from './dto/query-university.dto'

@Injectable()
export class UniversitiesService {
  constructor(private prisma: PrismaService) {}

  async findAll(query: QueryUniversityDto) {
    const { search, city, voivodeship, type, page = 1, limit = 20 } = query
    const skip = (page - 1) * limit

    const where: any = { isActive: true }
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
        orderBy: { name: 'asc' },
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
          _count: { select: { programs: true } },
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
          include: {
            fieldOfStudy: {
              select: {
                id: true,
                name: true,
                slug: true,
                level: true,
                isced: true,
              },
            },
            yearlyStats: { orderBy: { year: 'desc' }, take: 3 },
            employmentStats: { orderBy: { year: 'desc' }, take: 1 },
            recruitmentDeadlines: { where: { year: new Date().getFullYear() } },
          },
        },
        news: { orderBy: { publishedAt: 'desc' }, take: 5 },
        events: {
          where: { startDate: { gte: new Date() } },
          orderBy: { startDate: 'asc' },
          take: 5,
        },
        dormitories: true,
        studentOrgs: { take: 20 },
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
      where: { universityId: university.id },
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
      where: { isActive: true },
      select: { city: true },
      distinct: ['city'],
      orderBy: { city: 'asc' },
    })
    return result.map((r) => r.city)
  }
}
