import { MaturaService } from './matura.service'

function program(id: number, subjects: string[], threshold: number | null) {
  return {
    id,
    isActive: true,
    mode: 'FULL_TIME',
    maturaSubjects: subjects,
    university: { name: `Uni ${id}`, slug: `uni-${id}` },
    fieldOfStudy: { name: `Field ${id}`, slug: `field-${id}` },
    yearlyStats:
      threshold === null ? [] : [{ pointThreshold: threshold, acceptanceRate: 0.5 }],
  }
}

describe('MaturaService', () => {
  const prisma: any = {
    maturaStats: { findMany: jest.fn() },
    universityProgram: { findMany: jest.fn(), count: jest.fn() },
  }
  const service = new MaturaService(prisma)

  beforeEach(() => {
    jest.resetAllMocks()
    prisma.universityProgram.count.mockResolvedValue(100)
  })

  it('getStats filters by year and subject', async () => {
    prisma.maturaStats.findMany.mockResolvedValue([])
    await service.getStats(2023, 'math')
    expect(prisma.maturaStats.findMany).toHaveBeenCalledWith({
      where: { year: 2023, subject: { contains: 'math', mode: 'insensitive' } },
      orderBy: [{ year: 'desc' }, { subject: 'asc' }],
    })
  })

  it('getStats without filters uses an empty where', async () => {
    prisma.maturaStats.findMany.mockResolvedValue([])
    await service.getStats()
    expect(prisma.maturaStats.findMany.mock.calls[0][0].where).toEqual({})
  })

  it('getAvailableYears and getAvailableSubjects map rows', async () => {
    prisma.maturaStats.findMany.mockResolvedValueOnce([{ year: 2024 }, { year: 2023 }])
    expect(await service.getAvailableYears()).toEqual([2024, 2023])
    prisma.maturaStats.findMany.mockResolvedValueOnce([{ subject: 'a' }, { subject: 'b' }])
    expect(await service.getAvailableSubjects()).toEqual(['a', 'b'])
  })

  describe('calculateChances', () => {
    it('classifies chances by margin over threshold and sorts best first', async () => {
      prisma.universityProgram.findMany.mockResolvedValue([
        program(1, ['Math'], 100), // 80 vs 100 -> margin -20 very-low
        program(2, ['Math'], 75), // margin 5 medium
        program(3, ['Math'], 60), // margin 20 high
        program(4, ['Math'], 85), // margin -5 low
      ])
      const res = await service.calculateChances([
        { subject: 'math', level: 'EXTENDED' as any, score: 80 },
      ])
      expect(res.matches.map((r) => [r.programId, r.chanceOfGettingIn])).toEqual([
        [3, 'high'],
        [2, 'medium'],
        [4, 'low'],
        [1, 'very-low'],
      ])
      expect(res.matches[0]).toMatchObject({
        universitySlug: 'uni-3',
        fieldName: 'Field 3',
        calculatedPoints: 80,
        acceptanceRate: 0.5,
      })
      // Coverage is reported so the UI can say how much was skipped.
      expect(res.considered).toBe(4)
      expect(res.totalActive).toBe(100)
    })

    it('weights basic level scores by 0.6 and prefers extended', async () => {
      prisma.universityProgram.findMany.mockResolvedValue([program(1, ['Math'], 0)])
      const basic = await service.calculateChances([
        { subject: 'Math', level: 'BASIC' as any, score: 100 },
      ])
      expect(basic.matches[0].calculatedPoints).toBe(60)
      const both = await service.calculateChances([
        { subject: 'Math', level: 'BASIC' as any, score: 100 },
        { subject: 'Math', level: 'EXTENDED' as any, score: 40 },
      ])
      expect(both.matches[0].calculatedPoints).toBe(40)
    })

    it('defaults to medium without stats and 0 points without matching scores', async () => {
      prisma.universityProgram.findMany.mockResolvedValue([program(1, ['Physics'], null)])
      const res = await service.calculateChances([])
      expect(res.matches[0]).toMatchObject({
        chanceOfGettingIn: 'medium',
        pointThreshold: null,
        acceptanceRate: null,
        calculatedPoints: 0,
      })
    })
  })
})
