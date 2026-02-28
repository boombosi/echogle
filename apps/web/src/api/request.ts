import axios from 'axios'
import { toast } from 'sonner'
// const url=import.meta.env.VITE_API_BASE_URL|| 'http://localhost:8080'
/**
 * Axios 实例。
 */
const request = axios.create({
  baseURL:  "https://www.echogle.com/api",
  timeout: 10000,
})

request.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

request.interceptors.response.use(
  (response) => {
    const res = response.data
    if (res.code === 0) {
      return res.data
    }

    const errorMsg = res.message || '请求失败，请稍后重试'
    toast.error(errorMsg)
    return Promise.reject(new Error(errorMsg))
  },
  (error) => {
    toast.error('网络服务出错，请稍后重试')
    return Promise.reject(error)
  }
)

export default request
