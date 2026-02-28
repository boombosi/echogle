import { useState } from 'react'
import type { SubmitEvent } from 'react'
import { Eye, EyeOff, Lock, Mail } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { login } from '@/api/auth'
import type { LoginRequest } from '@/api/auth'
import { saveAuthSession } from '../storage'
import { isValidEmail, isValidPassword } from '../validators'

export default function LoginForm() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isSubmitting) return

    const trimmedEmail = email.trim()
    const trimmedPassword = password.trim()

    if (!trimmedEmail) {
      toast.error('请输入邮箱')
      return
    }
    if (!isValidEmail(trimmedEmail)) {
      toast.error('请输入有效的邮箱地址')
      return
    }
    if (!trimmedPassword) {
      toast.error('请输入密码')
      return
    }
    if (!isValidPassword(trimmedPassword)) {
      toast.error('密码格式不正确')
      return
    }

    setIsSubmitting(true)
    try {
      const requestBody: LoginRequest = {
        email: trimmedEmail,
        password: trimmedPassword,
      }
      const response = await login(requestBody)
      saveAuthSession(response, trimmedEmail)
      toast.success('登录成功')
      navigate('/articles', { replace: true })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form className="space-y-5" onSubmit={handleSubmit}>
      <div className="space-y-1.5">
        <label className="text-xs font-bold text-charcoal uppercase tracking-wider ml-1">邮箱</label>
        <div className="relative group">
          <Mail
            className="absolute left-4 top-1/2 -translate-y-1/2 text-stone/50 group-focus-within:text-charcoal transition-colors"
            size={18}
          />
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="name@example.com"
            className="w-full bg-stone/10 hover:bg-stone/20 focus:bg-white border-2 border-transparent focus:border-stone/20 rounded-xl py-3 pl-11 pr-4 text-charcoal placeholder:text-stone/50 outline-none transition-all font-medium"
            autoComplete="email"
            disabled={isSubmitting}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <div className="flex justify-between items-center ml-1">
          <label className="text-xs font-bold text-charcoal uppercase tracking-wider">密码</label>
          <Link to="/auth/forgot-password" className="text-xs text-accent hover:underline font-medium">
            忘记密码?
          </Link>
        </div>
        <div className="relative group">
          <Lock
            className="absolute left-4 top-1/2 -translate-y-1/2 text-stone/50 group-focus-within:text-charcoal transition-colors"
            size={18}
          />
          <input
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="••••••••"
            className="w-full bg-stone/10 hover:bg-stone/20 focus:bg-white border-2 border-transparent focus:border-stone/20 rounded-xl py-3 pl-11 pr-12 text-charcoal placeholder:text-stone/50 outline-none transition-all font-medium"
            autoComplete="current-password"
            disabled={isSubmitting}
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-stone/50 hover:text-charcoal transition-colors focus:outline-none"
            disabled={isSubmitting}
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className={`w-full rounded-xl py-3.5 font-medium transition-all flex items-center justify-center gap-2 mt-2 shadow-lg ${
          isSubmitting
            ? 'bg-stone-400 text-white cursor-not-allowed shadow-stone/20'
            : 'bg-charcoal text-white hover:bg-stone-900 active:scale-[0.98] shadow-charcoal/20'
        }`}
      >
        {isSubmitting ? '登录中...' : '登录'}
      </button>
    </form>
  )
}
