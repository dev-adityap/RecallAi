import axios, {
  type AxiosError,
  type InternalAxiosRequestConfig,
} from 'axios'

export const ACCESS_TOKEN_KEY = 'access_token'

const baseURL =
  import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000/api/v1'

export const apiClient = axios.create({
  baseURL,
  timeout: 30_000,
  headers: {
    'Content-Type': 'application/json',
  },
})

apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = localStorage.getItem(ACCESS_TOKEN_KEY)

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      const pathname = window.location.pathname
      const isAuthRoute = pathname === '/login' || pathname === '/register'

      if (!isAuthRoute) {
        localStorage.removeItem(ACCESS_TOKEN_KEY)
        window.dispatchEvent(new Event('auth:logout'))
      }
    }

    return Promise.reject(error)
  },
)

export default apiClient