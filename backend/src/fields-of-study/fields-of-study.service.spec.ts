import { FieldsOfStudyService } from './fields-of-study.service'

describe('FieldsOfStudyService', () => {
  const prisma: any = {
    fieldOfStudy: { findUnique: jest.fn() },
    employmentStats: { findMany: jest.fn() },
  }
  const service = new FieldsOfStudyService(prisma)

  beforeEach(() => jest.resetAllMocks())

  it('getEmploymentTrends weights each programme by its graduates', async () => {
    prisma.fieldOfStudy.findUnique.mockResolvedValue({ id: 1, name: 'Informatyka' })
    prisma.employmentStats.findMany.mockResolvedValue([
      { year: 2023, graduatesCount: 100, medianSalary: 9000, unemploymentRisk: 0.01, medianSalaryByYear: [8000, 10000] },
      { year: 2023, graduatesCount: 300, medianSalary: 5000, unemploymentRisk: null, medianSalaryByYear: [4000] },
      { year: 2024, graduatesCount: 0, medianSalary: 7000, unemploymentRisk: 0.02, medianSalaryByYear: [] },
    ])

    const { years } = await service.getEmploymentTrends('informatyka-i-stopien')

    expect(years[0]).toMatchObject({
      year: 2023,
      programs: 2,
      graduates: 400,
      medianSalary: 6000,
      // The programme without a value does not count towards the weight
      unemploymentRisk: 0.01,
      salaryByYear: [5000, 10000],
    })
    // No graduates, nothing to weight by
    expect(years[1]).toMatchObject({ year: 2024, graduates: 0, medianSalary: null })
  })
})
