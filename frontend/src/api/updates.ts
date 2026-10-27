import client from './client'
import { Event, News } from '../types'

export interface UpdatesQuery {
  universityId?: number
  fieldSlug?: string
  limit?: number
}

/** Aktualności and wydarzenia: everywhere, of one university, or of a field's universities. */
export const updatesApi = {
  getNews: (params?: UpdatesQuery) => client.get<News[]>('/news', { params }).then((r) => r.data),
  getEvents: (params?: UpdatesQuery) => client.get<Event[]>('/events', { params }).then((r) => r.data),
}
