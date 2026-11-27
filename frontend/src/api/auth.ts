import client from './client'
import { AuthResponse, RegisterResponse } from '../types'

export const authApi = {
  login: (email: string, password: string) =>
    client.post<AuthResponse>('/auth/login', { email, password }).then((r) => r.data),

  // Registration does not return a session: the account is active after the e-mail is verified.
  register: (email: string, password: string, name?: string) =>
    client.post<RegisterResponse>('/auth/register', { email, password, name }).then((r) => r.data),

  verifyEmail: (token: string) =>
    client.post<AuthResponse>('/auth/verify-email', { token }).then((r) => r.data),

  resendVerification: (email: string) =>
    client.post<{ message: string }>('/auth/resend-verification', { email }).then((r) => r.data),

  forgotPassword: (email: string) =>
    client.post<{ message: string }>('/auth/forgot-password', { email }).then((r) => r.data),

  resetPassword: (token: string, password: string) =>
    client.post<{ message: string }>('/auth/reset-password', { token, password }).then((r) => r.data),
}
