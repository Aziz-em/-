import axios from 'axios'

const api = axios.create({ baseURL: '/api' })

api.interceptors.request.use(c => {
  const t = sessionStorage.getItem('cs_token')
  if (t) c.headers.Authorization = `Bearer ${t}`
  return c
})

api.interceptors.response.use(r => r, e => {
  if (e.response?.status === 401) {
    sessionStorage.removeItem('cs_token')
    sessionStorage.removeItem('cs_user')
    window.location.href = '/login'
  }
  return Promise.reject(e)
})

export default api
