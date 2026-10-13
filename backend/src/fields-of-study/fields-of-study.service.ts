import { Injectable, NotFoundException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { QueryFieldDto } from './dto/query-field.dto'

@Injectable()
export class FieldsOfStudyService {
  constructor(private prisma: PrismaService) {}

  async findAll(query: QueryFieldDto) {
    const { search, level, page = 1, limit = 20 } = query
    const skip = (page - 1) * limit

    const where: any = { isActive: true }
    if (search) {
      where.name = { contains: search, mode: 'insensitive' }
    }
    if (level) where.level = level

    const [data, total] = await Promise.all([
      this.prisma.fieldOfStudy.findMany({
        where,
        skip,
        take: limit,
        orderBy: { name: 'asc' },
        include: {
          _count: { select: { programs: true } },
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
            yearlyStats: { orderBy: { year: 'desc' }, take: 3 },
            employmentStats: { orderBy: { year: 'desc' }, take: 2 },
            recruitmentDeadlines: {
              where: { year: new Date().getFullYear() },
              orderBy: { phase: 'asc' },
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

  async getEmploymentTrends(slug: string) {
    const field = await this.prisma.fieldOfStudy.findUnique({
      where: { slug },
      select: { id: true, name: true },
    })
    if (!field) throw new NotFoundException('Field not found')

    const stats = await this.prisma.employmentStats.findMany({
      where: { program: { fieldId: field.id } },
      orderBy: { year: 'asc' },
      include: {
        program: {
          include: {
            university: { select: { name: true, shortName: true, slug: true } },
          },
        },
      },
    })

    return { field, stats }
  }
}
