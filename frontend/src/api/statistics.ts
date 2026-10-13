import client from './client'
import { StatisticsOverview } from '../types'

export const statisticsApi = {
  getOverview: () =>
    client.get<StatisticsOverview>('/statistics/overview').then((r) => r.data),

  getTopByResearch: (limit = 10) =>
    client
      .get('/statistics/universities/research', { params: { limit } })
      .then((r) => r.data),

  getTopByEmployment: (limit = 10) =>
    client
      .get('/statistics/universities/employment', { params: { limit } })
      .then((r) => r.data),

  getSalaryRanking: (limit = 20) =>
    client
      .get('/statistics/rankings/salary', { params: { limit } })
      .then((r) => r.data),

  getEmploymentRanking: (limit = 20) =>
    client
      .get('/statistics/rankings/employment', { params: { limit } })
      .then((r) => r.data),

  getCompletionRanking: (limit = 20) =>
    client
      .get('/statistics/rankings/completion', { params: { limit } })
      .then((r) => r.data),

  comparePrograms: (programIds: number[]) =>
    client
      .get('/statistics/compare', { params: { ids: programIds.join(',') } })
      .then((r) => r.data),
}
