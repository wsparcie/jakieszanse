import { StatisticsService } from './statistics.service'

describe('StatisticsService', () => {
  const prisma: any = {
    university: { count: jest.fn(), findMany: jest.fn() },
    fieldOfStudy: { count: jest.fn() },
    universityProgram: { count: jest.fn(), findMany: jest.fn() },
    employmentStats: { aggregate: jest.fn(), groupBy: jest.fn(), findMany: jest.fn() },
  }
  const service = new StatisticsService(prisma)

  beforeEach(() => jest.resetAllMocks())

  it('getOverview counts and averages the latest graduation year', async () => {
    prisma.university.count.mockResolvedValue(3)
    prisma.fieldOfStudy.count.mockResolvedValue(5)
    prisma.universityProgram.count.mockResolvedValue(9)
    prisma.employmentStats.aggregate
      .mockResolvedValueOnce({ _max: { year: 2024 } })
      .mockResolvedValueOnce({ _sum: { graduatesCount: 120 }, _avg: { medianSalary: 7000 } })
    expect(await service.getOverview()).toEqual({
      universities: 3,
      fieldsOfStudy: 5,
      programs: 9,
      latestGraduationYear: 2024,
      graduatesInLatestYear: 120,
      avgMedianSalary: 7000,
    })
    expect(prisma.employmentStats.aggregate.mock.calls[1][0].where).toEqual({ year: 2024 })
  })

  it('getTopUniversitiesByResearch honours the limit', async () => {
    prisma.university.findMany.mockResolvedValue([])
    await service.getTopUniversitiesByResearch(4)
    expect(prisma.university.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ take: 4, orderBy: { researchCount: 'desc' } }),
    )
  })

  it('getTopUniversitiesByEmployment attaches average stats and limits results', async () => {
    prisma.employmentStats.groupBy.mockResolvedValue([
      { programId: 1, _avg: { medianSalary: 9000 } },
      { programId: 2, _avg: { medianSalary: 8000 } },
    ])
    prisma.universityProgram.findMany.mockResolvedValue([{ id: 1 }, { id: 2 }])
    const res = await service.getTopUniversitiesByEmployment(1)
    expect(res).toEqual([{ id: 1, avgStats: { medianSalary: 9000 } }])
  })

  it('comparePrograms queries by ids', async () => {
    prisma.universityProgram.findMany.mockResolvedValue([])
    await service.comparePrograms([1, 2])
    expect(prisma.universityProgram.findMany.mock.calls[0][0].where).toEqual({
      id: { in: [1, 2] },
    })
  })
})
