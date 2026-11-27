import client from './client'
import { MaturaStats, MaturaScore, ProgramMatch } from '../types'

export interface MaturaMatches {
  matches: ProgramMatch[]
  considered: number
  totalActive: number
}

export const maturaApi = {
  getYears: () => client.get<number[]>('/matura/stats/years').then((r) => r.data),

  getSubjects: () => client.get<string[]>('/matura/stats/subjects').then((r) => r.data),

  /** One subject, both levels, every year. */
  getSubjectHistory: (subject: string) =>
    client.get<MaturaStats[]>('/matura/stats/subject', { params: { name: subject } }).then((r) => r.data),

  calculate: (scores: MaturaScore[]) =>
    client.post<MaturaMatches>('/matura/calculate', { scores }).then((r) => r.data),
}
