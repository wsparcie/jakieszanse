import client from './client'
import { AuthResponse } from '../types'

export const authApi = {
  login: (email: string, password: string) =>
    client
      .post<AuthResponse>('/auth/login', { email, password })
      .then((r) => r.data),

  register: (email: string, password: string, name?: string) =>
    client
      .post<AuthResponse>('/auth/register', { email, password, name })
      .then((r) => r.data),
}
