import { Injectable } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { MaturaLevel } from '@prisma/client'

export interface MaturaScore {
  subject: string
  level: MaturaLevel
  score: number
}

export interface ProgramMatch {
  programId: number
  universitySlug: string
  universityName: string
  fieldSlug: string
  fieldName: string
  mode: string
  pointThreshold: number | null
  acceptanceRate: number | null
  calculatedPoints: number
  chanceOfGettingIn: 'high' | 'medium' | 'low' | 'very-low'
}

export interface MaturaMatches {
  matches: ProgramMatch[]
  /** Programmes with known matura requirements that could actually be scored. */
  considered: number
  /** All active programmes; most have no published matura requirements, so they are skipped. */
  totalActive: number
}

@Injectable()
export class MaturaService {
  constructor(private prisma: PrismaService) {}

  async getStats(year?: number, subject?: string) {
    const where: any = {}
    if (year) where.year = year
    if (subject) where.subject = { contains: subject, mode: 'insensitive' }

    return this.prisma.maturaStats.findMany({
      where,
      orderBy: [{ year: 'desc' }, { subject: 'asc' }],
    })
  }

  async getStatsBySubject(subject: string) {
    return this.prisma.maturaStats.findMany({
      where: { subject: { contains: subject, mode: 'insensitive' } },
      orderBy: { year: 'desc' },
    })
  }

  async getAvailableYears() {
    const result = await this.prisma.maturaStats.findMany({
      select: { year: true },
      distinct: ['year'],
      orderBy: { year: 'desc' },
    })
    return result.map((r) => r.year)
  }

  async getAvailableSubjects() {
    const result = await this.prisma.maturaStats.findMany({
      select: { subject: true },
      distinct: ['subject'],
      orderBy: { subject: 'asc' },
    })
    return result.map((r) => r.subject)
  }

  /**
   * Matura calculator: given user's matura scores, find programs they could qualify for
   * and calculate their chances of admission.
   */
  async calculateChances(scores: MaturaScore[]): Promise<MaturaMatches> {
    // Build a score map for quick lookup: subject+level -> score
    const scoreMap = new Map<string, number>()
    for (const s of scores) {
      scoreMap.set(`${s.subject.toLowerCase()}:${s.level}`, s.score)
    }

    // Only programmes whose required matura subjects are known can be scored. Most
    // programmes have none, so we also report how many were considered out of all active ones.
    const [programs, totalActive] = await Promise.all([
      this.prisma.universityProgram.findMany({
        where: { isActive: true, maturaSubjects: { isEmpty: false } },
        include: {
          university: { select: { name: true, slug: true } },
          fieldOfStudy: { select: { name: true, slug: true } },
          yearlyStats: { orderBy: { year: 'desc' }, take: 1 },
        },
      }),
      this.prisma.universityProgram.count({ where: { isActive: true } }),
    ])

    const results: ProgramMatch[] = []

    for (const program of programs) {
      const latestStats = program.yearlyStats[0]

      // Calculate "recruitment points" from matura scores
      // Polish system: usually best subject score * weight
      let calculatedPoints = 0
      for (const subject of program.maturaSubjects) {
        const extScore = scoreMap.get(`${subject.toLowerCase()}:EXTENDED`)
        const basicScore = scoreMap.get(`${subject.toLowerCase()}:BASIC`)
        const score = extScore ?? (basicScore ? basicScore * 0.6 : 0)
        calculatedPoints = Math.max(calculatedPoints, score)
      }

      const threshold = latestStats?.pointThreshold ?? null
      let chanceOfGettingIn: ProgramMatch['chanceOfGettingIn'] = 'medium'

      if (threshold !== null) {
        const margin = calculatedPoints - threshold
        if (margin >= 10) chanceOfGettingIn = 'high'
        else if (margin >= 0) chanceOfGettingIn = 'medium'
        else if (margin >= -10) chanceOfGettingIn = 'low'
        else chanceOfGettingIn = 'very-low'
      }

      results.push({
        programId: program.id,
        universitySlug: program.university.slug,
        universityName: program.university.name,
        fieldSlug: program.fieldOfStudy.slug,
        fieldName: program.fieldOfStudy.name,
        mode: program.mode,
        pointThreshold: threshold,
        acceptanceRate: latestStats?.acceptanceRate ?? null,
        calculatedPoints,
        chanceOfGettingIn,
      })
    }

    // Sort: high chance first, then by university name
    const order = ['high', 'medium', 'low', 'very-low']
    results.sort(
      (a, b) =>
        order.indexOf(a.chanceOfGettingIn) - order.indexOf(b.chanceOfGettingIn),
    )

    return { matches: results, considered: programs.length, totalActive }
  }
}
