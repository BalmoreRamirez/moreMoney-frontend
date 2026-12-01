import axios from 'axios'
import { encodeUrlSegment } from './urlEncoding'
import { debeCerrarSesion } from './sesion'

const api = axios.create({ baseURL: '/api' })

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers['Authorization'] = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (debeCerrarSesion(error)) {
      localStorage.removeItem('token')
      localStorage.removeItem('usuario')
      window.location.href = `/${encodeUrlSegment('login')}`
    }
    return Promise.reject(error)
  }
)

export default api
