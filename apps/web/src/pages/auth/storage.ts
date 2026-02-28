import type { AuthResponse } from '@/api/auth'

/**
 * 持久化认证信息，供请求拦截器和导航栏登录态复用。
 */
export function saveAuthSession(auth: AuthResponse, email: string): void {
  localStorage.setItem('token', auth.token)
  localStorage.setItem('userId', auth.id)
  localStorage.setItem('nickname', auth.nickname)
  localStorage.setItem('email', email)
}
