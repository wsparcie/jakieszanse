import client from './client'
import { FieldOfStudy, FieldOfStudyDetail, FieldTrends, PaginatedResponse } from '../types'

export interface FieldQuery {
  search?: string
  level?: string
  page?: number
  limit?: number
}

export const fieldsApi = {
  getAll: (params?: FieldQuery) =>
    client.get<PaginatedResponse<FieldOfStudy>>('/fields', { params }).then((r) => r.data),

  getBySlug: (slug: string) =>
    client.get<FieldOfStudyDetail>(`/fields/${encodeURIComponent(slug)}`).then((r) => r.data),

  getEmploymentTrends: (slug: string) =>
    client.get<FieldTrends>(`/fields/${encodeURIComponent(slug)}/employment-trends`).then((r) => r.data),
}
