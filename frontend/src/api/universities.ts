import client from './client'
import { University, UniversityDetail, PaginatedResponse } from '../types'

export interface UniversityQuery {
  search?: string
  city?: string
  voivodeship?: string
  type?: string
  page?: number
  limit?: number
}

export const universitiesApi = {
  getAll: (params?: UniversityQuery) =>
    client
      .get<PaginatedResponse<University>>('/universities', { params })
      .then((r) => r.data),

  getBySlug: (slug: string) =>
    client.get<UniversityDetail>(`/universities/${slug}`).then((r) => r.data),

  getStats: (slug: string) =>
    client.get(`/universities/${slug}/stats`).then((r) => r.data),

  getCities: () =>
    client.get<string[]>('/universities/cities').then((r) => r.data),
}
