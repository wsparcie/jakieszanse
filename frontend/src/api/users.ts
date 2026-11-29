import client from './client'
import { MaturaLevel, Profile } from '../types'

export const usersApi = {
  getMe: () => client.get<Profile>('/users/me').then((r) => r.data),

  saveUniversity: (id: number) => client.post(`/users/me/universities/${id}`),
  unsaveUniversity: (id: number) => client.delete(`/users/me/universities/${id}`),
  saveField: (id: number) => client.post(`/users/me/fields/${id}`),
  unsaveField: (id: number) => client.delete(`/users/me/fields/${id}`),

  saveMaturaScore: (score: { subject: string; level: MaturaLevel; score: number; year: number }) =>
    client.post('/users/me/matura-scores', score),
  deleteMaturaScore: (id: number) => client.delete(`/users/me/matura-scores/${id}`),

  exportData: () => client.get<Profile>('/users/me/export').then((r) => r.data),
  deleteAccount: () => client.delete('/users/me').then((r) => r.data),
}
