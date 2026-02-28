import { useEffect, useState } from 'react'
import type { SubmitEvent } from 'react'
import { Eye, EyeOff, KeyRound, Lock, Mail, User } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { register, sendCode } from '@/api/auth'
import type { RegisterRequest, SendCodeRequest } from '@/api/auth'
import { saveAuthSession } from '../storage'
import { isPasswordConfirmed, isValidCode, isValidEmail, isValidPassword } from '../validators'

export default function RegisterForm() {
  const navigate = useNavigate()
  const [nickname, setNickname] = useState('')
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [isSendingCode, setIsSendingCode] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [countdown, setCountdown] = useState(0)

  useEffect(() => {
    if (countdown <= 0) return
    const timer = window.setTimeout(() => {
      setCountdown((prev) => prev - 1)
    }, 1000)
    return () => window.clearTimeout(timer)
  }, [countdown])

  const handleSendCode = async () => {
    if (isSendingCode || countdown > 0) return

    const trimmedEmail = email.trim()
    if (!trimmedEmail) {
      toast.error('请输入邮箱')
      return
    }
    if (!isValidEmail(trimmedEmail)) {
      toast.error('请输入有效的邮箱地址')
      return
    }

    setIsSendingCode(true)
    try {
      const requestBody: SendCodeRequest =
          {
              email: trimmedEmail,
              type:"register"
      }
      await sendCode(requestBody)
      setCountdown(60)
      toast.success('验证码已发送，请检查邮箱')
    } finally {
      setIsSendingCode(false)
    }
  }

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isSubmitting) return

    const trimmedNickname = nickname.trim()
    const trimmedEmail = email.trim()
    const trimmedCode = code.trim()
    const trimmedPassword = password.trim()
    const trimmedConfirmPassword = confirmPassword.trim()

    if (!trimmedNickname) {
      toast.error('请输入昵称')
      return
    }
    if (!trimmedEmail) {
      toast.error('请输入邮箱')
      return
    }
    if (!isValidEmail(trimmedEmail)) {
      toast.error('请输入有效的邮箱地址')
      return
    }
    if (!isValidCode(trimmedCode)) {
      toast.error('验证码必须为4位数字')
      return
    }
    if (!isValidPassword(trimmedPassword)) {
      toast.error('密码格式不正确')
      return
    }
    if (!isPasswordConfirmed(trimmedPassword, trimmedConfirmPassword)) {
      toast.error('两次输入的密码不一致')
      return
    }

    setIsSubmitting(true)
    try {
      const requestBody: RegisterRequest = {
        nickname: trimmedNickname,
        email: trimmedEmail,
        password: trimmedPassword,
        code: trimmedCode,
      }
      const response = await register(requestBody)
      saveAuthSession(response, trimmedEmail)
      toast.success('注册成功')
      navigate('/articles', { replace: true })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form className="space-y-5" onSubmit={handleSubmit}>
      <div className="space-y-1.5">
        <label className="text-xs font-bold text-charcoal uppercase tracking-wider ml-1">昵称</label>
        <div className="relative group">
          <User
            className="absolute left-4 top-1/2 -translate-y-1/2 text-stone/50 group-focus-within:text-charcoal transition-colors"
            size={18}
          />
          <input
            type="text"
            value={nickname}
            onChange={(event) => setNickname(event.target.value)}
            placeholder="你的称呼"
            className="w-full bg-stone/10 hover:bg-stone/20 focus:bg-white border-2 border-transparent focus:border-stone/20 rounded-xl py-3 pl-11 pr-4 text-charcoal placeholder:text-stone/50 outline-none transition-all font-medium"
            disabled={isSubmitting}
          />
        </div>
      </div>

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
        <label className="text-xs font-bold text-charcoal uppercase tracking-wider ml-1">验证码</label>
        <div className="flex gap-3">
          <div className="relative group flex-1">
            <KeyRound
              className="absolute left-4 top-1/2 -translate-y-1/2 text-stone/50 group-focus-within:text-charcoal transition-colors"
              size={18}
            />
            <input
              type="text"
              value={code}
              onChange={(event) => setCode(event.target.value.replace(/\D/g, '').slice(0, 4))}
              placeholder="4位验证码"
              maxLength={4}
              className="w-full bg-stone/10 hover:bg-stone/20 focus:bg-white border-2 border-transparent focus:border-stone/20 rounded-xl py-3 pl-11 pr-4 text-charcoal placeholder:text-stone/50 outline-none transition-all font-medium tracking-widest"
              disabled={isSubmitting}
            />
          </div>
          <button
            type="button"
            disabled={!email.trim() || countdown > 0 || isSendingCode || isSubmitting}
            onClick={handleSendCode}
            className={`px-4 rounded-xl font-medium text-sm transition-all whitespace-nowrap min-w-25 ${
              !email.trim() || countdown > 0 || isSendingCode || isSubmitting
                ? 'bg-stone/10 text-stone cursor-not-allowed'
                : 'bg-charcoal text-white hover:bg-stone-800 active:scale-95 shadow-lg shadow-charcoal/10'
            }`}
          >
            {isSendingCode ? '发送中...' : countdown > 0 ? `${countdown}s` : '获取验证码'}
          </button>
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-bold text-charcoal uppercase tracking-wider ml-1">密码</label>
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
            autoComplete="new-password"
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

      <div className="space-y-1.5">
        <label className="text-xs font-bold text-charcoal uppercase tracking-wider ml-1">确认密码</label>
        <div className="relative group">
          <Lock
            className="absolute left-4 top-1/2 -translate-y-1/2 text-stone/50 group-focus-within:text-charcoal transition-colors"
            size={18}
          />
          <input
            type={showConfirmPassword ? 'text' : 'password'}
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            placeholder="重复密码"
            className="w-full bg-stone/10 hover:bg-stone/20 focus:bg-white border-2 border-transparent focus:border-stone/20 rounded-xl py-3 pl-11 pr-12 text-charcoal placeholder:text-stone/50 outline-none transition-all font-medium"
            autoComplete="new-password"
            disabled={isSubmitting}
          />
          <button
            type="button"
            onClick={() => setShowConfirmPassword((prev) => !prev)}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-stone/50 hover:text-charcoal transition-colors focus:outline-none"
            disabled={isSubmitting}
          >
            {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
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
        {isSubmitting ? '提交中...' : '注册'}
      </button>
    </form>
  )
}
