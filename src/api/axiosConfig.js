import axios from 'axios'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'https://localhost:7165/api',
  timeout: 30000,
})

export const BASE_URL = import.meta.env.VITE_API_URL || 'https://localhost:7165';

api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('accessToken')

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Не видаляємо токен при неправильному логіні.
      // 401 на захищеному endpoint означає,
      // що поточна сесія більше не авторизована.
      const url = error.config?.url ?? ''

      if (!url.includes('/auth/login')) {
        sessionStorage.removeItem('accessToken')
        sessionStorage.removeItem('userId')
      }
    }

    return Promise.reject(error)
  }
)

export default api
