import client from './client'
import { MaturaStats, MaturaScore, ProgramMatch } from '../types'

export const maturaApi = {
  getStats: (year?: number) =>
    client
      .get<MaturaStats[]>('/matura/stats', { params: year ? { year } : {} })
      .then((r) => r.data),

  getStatsBySubject: (year: number, subject: string) =>
    client
      .get<MaturaStats[]>('/matura/stats', { params: { year, subject } })
      .then((r) => r.data),

  getYears: () =>
    client.get<number[]>('/matura/stats/years').then((r) => r.data),

  getSubjects: () =>
    client.get<string[]>('/matura/stats/subjects').then((r) => r.data),

  getAvailableYears: () =>
    client.get<number[]>('/matura/stats/years').then((r) => r.data),

  getAvailableSubjects: () =>
    client.get<string[]>('/matura/stats/subjects').then((r) => r.data),

  calculate: (scores: MaturaScore[]) =>
    client
      .post<ProgramMatch[]>('/matura/calculate', { scores })
      .then((r) => r.data),

  calculateChances: (scores: MaturaScore[]) =>
    client
      .post<ProgramMatch[]>('/matura/calculate', { scores })
      .then((r) => r.data),
}
