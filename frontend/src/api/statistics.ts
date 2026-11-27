import client from './client'
import {
  PaginatedResponse,
  ProgramRow,
  StatisticsOverview,
  UniversityProgram,
  UniversityRow,
} from '../types'

export interface ProgramQuery {
  search?: string
  level?: string
  mode?: string
  voivodeship?: string
  city?: string
  subject?: string
  maxThreshold?: number
  minGraduates?: number
  sort?: string
  order?: 'asc' | 'desc'
  page?: number
  limit?: number
}

export interface Coverage {
  source: string
  asOf: number | null
  graduationYears: { year: number; programs: number; graduates: number }[]
  admissionYears: { year: number; programs: number; students: number }[]
  programs: { active: number; withOutcomes: number }
  universities: { active: number; withOutcomes: number }
}

export const statisticsApi = {
  getOverview: () => client.get<StatisticsOverview>('/statistics/overview').then((r) => r.data),

  getCoverage: () => client.get<Coverage>('/statistics/coverage').then((r) => r.data),

  getPrograms: (params: ProgramQuery) =>
    client.get<PaginatedResponse<ProgramRow>>('/statistics/programs', { params }).then((r) => r.data),

  getUniversities: (limit = 50) =>
    client.get<UniversityRow[]>('/statistics/universities', { params: { limit } }).then((r) => r.data),

  getSalaryRanking: (limit = 20) =>
    client.get<ProgramRow[]>('/statistics/rankings/salary', { params: { limit } }).then((r) => r.data),

  getEmploymentRanking: (limit = 20) =>
    client.get<ProgramRow[]>('/statistics/rankings/employment', { params: { limit } }).then((r) => r.data),

  getCompletionRanking: (limit = 20) =>
    client.get<ProgramRow[]>('/statistics/rankings/completion', { params: { limit } }).then((r) => r.data),

  /** Full history of up to four programmes. */
  comparePrograms: (programIds: number[]) =>
    client
      .get<UniversityProgram[]>('/statistics/compare', { params: { ids: programIds.join(',') } })
      .then((r) => r.data),
}
