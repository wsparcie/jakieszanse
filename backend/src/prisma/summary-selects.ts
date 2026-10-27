import { Prisma } from '@prisma/client'

/*
 * What lists of programmes (a university's, a field's) carry per programme: the latest
 * numbers only. A programme's full history comes from /statistics/compare?ids=...
 */

export const EMPLOYMENT_SUMMARY = {
  select: {
    year: true,
    graduatesCount: true,
    medianSalary: true,
    medianSalaryFirstYear: true,
    relativeWageIndex: true,
    unemploymentRisk: true,
    avgJobSearchTimeMonths: true,
    workingInFirstYearPct: true,
  },
  orderBy: { year: 'desc' },
  take: 1,
} satisfies Prisma.UniversityProgram$employmentStatsArgs

export const COHORT_SUMMARY = {
  select: {
    year: true,
    pointThreshold: true,
    acceptanceLimit: true,
    applicantsCount: true,
    enrolledCount: true,
    completionRate: true,
    dropoutRate: true,
  },
  orderBy: { year: 'desc' },
  // The newest cohorts are still studying; the latest completion rate is usually 4-6 years back.
  take: 8,
} satisfies Prisma.UniversityProgram$yearlyStatsArgs
