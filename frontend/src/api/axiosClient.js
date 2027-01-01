import axios from 'axios'

// Backend address used by all API calls
const axiosClient = axios.create({ baseURL: 'http://localhost:8080/api' })

// If a login token exists, send it with every request
axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Redirect to login if the backend reports an expired/invalid token
axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const isLoginRequest = error.config?.url?.includes('/auth/login')
    if (error.response?.status === 401 && !isLoginRequest) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      if (window.location.pathname !== '/login') {
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  }
)

// Get a readable error message from the backend
export const errorMessage = (error) =>
  error.response?.data?.message || 'Request failed. Is the backend running?'

export default axiosClient
