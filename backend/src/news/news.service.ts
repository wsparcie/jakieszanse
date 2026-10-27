import { Injectable } from '@nestjs/common'
import { Prisma } from '@prisma/client'
import { PrismaService } from '../prisma/prisma.service'
import { QueryUpdatesDto } from './dto/query-updates.dto'

const UNIVERSITY = { select: { id: true, name: true, shortName: true, slug: true, city: true } }

@Injectable()
export class NewsService {
  constructor(private prisma: PrismaService) {}

  async findNews({ universityId, fieldSlug, limit = 10 }: QueryUpdatesDto) {
    return this.prisma.news.findMany({
      where: { isActive: true, university: this.universityFilter(universityId, fieldSlug) },
      orderBy: { publishedAt: 'desc' },
      take: limit,
      include: { university: UNIVERSITY },
    })
  }

  /** Upcoming events, the soonest first. */
  async findEvents({ universityId, fieldSlug, limit = 10 }: QueryUpdatesDto) {
    return this.prisma.event.findMany({
      where: {
        startDate: { gte: new Date() },
        university: this.universityFilter(universityId, fieldSlug),
      },
      orderBy: { startDate: 'asc' },
      take: limit,
      include: { university: UNIVERSITY },
    })
  }

  private universityFilter(
    universityId?: number,
    fieldSlug?: string,
  ): Prisma.UniversityWhereInput | undefined {
    if (!universityId && !fieldSlug) return undefined
    return {
      ...(universityId && { id: universityId }),
      ...(fieldSlug && {
        programs: { some: { isActive: true, fieldOfStudy: { slug: fieldSlug } } },
      }),
    }
  }
}
