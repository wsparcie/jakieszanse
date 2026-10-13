import { Injectable } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'

@Injectable()
export class StatisticsService {
  constructor(private prisma: PrismaService) {}

  async getOverview() {
    const [universities, fieldsOfStudy, programs, salaryAgg] =
      await Promise.all([
        this.prisma.university.count({ where: { isActive: true } }),
        this.prisma.fieldOfStudy.count({ where: { isActive: true } }),
        this.prisma.universityProgram.count({ where: { isActive: true } }),
        this.prisma.employmentStats.aggregate({ _avg: { medianSalary: true } }),
      ])

    return {
      universities,
      fieldsOfStudy,
      programs,
      avgMedianSalary: salaryAgg._avg.medianSalary,
    }
  }

  async getTopUniversitiesByResearch(limit = 10) {
    return this.prisma.university.findMany({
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
    })
  }

  async getTopUniversitiesByEmployment(limit = 10) {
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
  }

  async getSalaryRanking(limit = 20) {
    const result = await this.prisma.employmentStats.findMany({
      where: { medianSalary: { not: null } },
      orderBy: { medianSalary: 'desc' },
      take: limit,
      include: {
        program: {
          include: {
            university: {
              select: { name: true, slug: true, shortName: true, city: true },
            },
            fieldOfStudy: { select: { name: true, slug: true, level: true } },
          },
        },
      },
    })
    return result
  }

  async getEmploymentRanking(limit = 20) {
    const result = await this.prisma.employmentStats.findMany({
      where: { unemploymentRisk: { not: null } },
      orderBy: { unemploymentRisk: 'asc' },
      take: limit,
      include: {
        program: {
          include: {
            university: {
              select: { name: true, slug: true, shortName: true, city: true },
            },
            fieldOfStudy: { select: { name: true, slug: true, level: true } },
          },
        },
      },
    })
    return result
  }

  async getCompletionRanking(limit = 20) {
    const result = await this.prisma.programYearlyStats.findMany({
      where: { completionRate: { not: null } },
      orderBy: { completionRate: 'desc' },
      take: limit,
      include: {
        program: {
          include: {
            university: {
              select: { name: true, slug: true, shortName: true, city: true },
            },
            fieldOfStudy: { select: { name: true, slug: true, level: true } },
          },
        },
      },
    })
    return result
  }

  async comparePrograms(programIds: number[]) {
    return this.prisma.universityProgram.findMany({
      where: { id: { in: programIds } },
      include: {
        university: {
          select: { name: true, slug: true, shortName: true, city: true },
        },
        fieldOfStudy: { select: { name: true, slug: true, level: true } },
        yearlyStats: { orderBy: { year: 'desc' }, take: 3 },
        employmentStats: { orderBy: { year: 'desc' }, take: 3 },
      },
    })
  }
}
