import client from './client'
import { FieldOfStudy, FieldOfStudyDetail, PaginatedResponse } from '../types'

export interface FieldQuery {
  search?: string
  level?: string
  page?: number
  limit?: number
}

export const fieldsApi = {
  getAll: (params?: FieldQuery) =>
    client
      .get<PaginatedResponse<FieldOfStudy>>('/fields', { params })
      .then((r) => r.data),

  getBySlug: (slug: string) =>
    client.get<FieldOfStudyDetail>(`/fields/${slug}`).then((r) => r.data),

  getEmploymentTrends: (slug: string) =>
    client.get(`/fields/${slug}/employment-trends`).then((r) => r.data),

  compare: (slugs: string[]) =>
    client
      .get('/fields/compare/multi', { params: { slugs: slugs.join(',') } })
      .then((r) => r.data),
}
