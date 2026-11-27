import axios from 'axios'

const client = axios.create({
  baseURL: '/api/v1',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
})

// Attach JWT Bearer token from localStorage
client.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Global response error handler
client.interceptors.response.use(
  (res) => res,
  (error) => {
    // A 401 on an authenticated call means the session expired: clear it and go to login.
    // A 401 from an /auth/* call is a normal answer (wrong password, unverified account), so
    // leave it to the page to show the message — never redirect/reload under it.
    const status = error.response?.status
    const url: string = error.config?.url ?? ''
    const isAuthCall = url.startsWith('/auth/')
    if (status === 401 && !isAuthCall) {
      localStorage.removeItem('access_token')
      localStorage.removeItem('user')
      if (window.location.pathname !== '/login') window.location.href = '/login'
    }
    return Promise.reject(error)
  },
)

export default client
