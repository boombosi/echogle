import { useEffect, useState } from 'react'
import type { SubmitEvent } from 'react'
import { ArrowLeft, ArrowRight, Eye, EyeOff, KeyRound, Lock, Mail } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { resetPassword, sendCode } from '@/api/auth'
import type { SendCodeRequest, resetPasswordRequest } from '@/api/auth'
import { isPasswordConfirmed, isValidCode, isValidEmail, isValidPassword } from '@/pages/auth/validators'

type ResetStep = 'request' | 'verify' | 'reset'

export default function ForgotPasswordPage() {
  const navigate = useNavigate()
  const [step, setStep] = useState<ResetStep>('request')
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [countdown, setCountdown] = useState(0)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [isSendingCode, setIsSendingCode] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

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
      const requestBody: SendCodeRequest = { email: trimmedEmail,type:"reset-password" }
      await sendCode(requestBody)
      setCountdown(60)
      if (step === 'request') {
        setStep('verify')
      }
      toast.success('验证码已发送，请检查邮箱')
    } finally {
      setIsSendingCode(false)
    }
  }

  const handleVerifyCode = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    const trimmedCode = code.trim()

    if (!isValidCode(trimmedCode)) {
      toast.error('验证码必须为4位数字')
      return
    }
    setStep('reset')
  }

  const handleResetPassword = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isSubmitting) return

    const trimmedEmail = email.trim()
    const trimmedCode = code.trim()
    const trimmedPassword = password.trim()
    const trimmedConfirmPassword = confirmPassword.trim()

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
      const requestBody: resetPasswordRequest = {
        email: trimmedEmail,
        code: trimmedCode,
        password: trimmedPassword,
      }
      await resetPassword(requestBody)
      toast.success('密码修改成功，请重新登录')
      navigate('/auth/login?mode=login', { replace: true })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-cream flex flex-col justify-center items-center p-4">
      <div className="bg-white w-full max-w-md rounded-3xl p-8 shadow-xl shadow-stone/5 border border-stone/10 animate-fade-in-up relative">
        <Link
          to="/auth/login?mode=login"
          className="absolute top-6 left-6 text-stone hover:text-charcoal transition-colors p-2 hover:bg-sand/30 rounded-full"
        >
          <ArrowLeft size={20} />
        </Link>

        <div className="text-center mb-8 px-4 mt-8">
          <h2 className="text-xl font-bold text-charcoal mb-2">
            {step === 'request' && '找回密码'}
            {step === 'verify' && '输入验证码'}
            {step === 'reset' && '重置新密码'}
          </h2>
          <p className="text-sm text-stone leading-relaxed">
            {step === 'request' && '请输入您的注册邮箱获取验证码'}
            {step === 'verify' && `验证码已发送至 ${email}`}
            {step === 'reset' && '请设置您的新登录密码'}
          </p>
        </div>

        {step === 'request' && (
          <form
            className="space-y-6"
            onSubmit={(event) => {
              event.preventDefault()
              void handleSendCode()
            }}
          >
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
                  disabled={isSendingCode}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSendingCode}
              className={`w-full rounded-xl py-3.5 font-medium transition-all flex items-center justify-center gap-2 shadow-lg shadow-charcoal/20 group ${
                isSendingCode
                  ? 'bg-stone-400 text-white cursor-not-allowed shadow-stone/20'
                  : 'bg-charcoal text-white hover:bg-stone-900 active:scale-[0.98]'
              }`}
            >
              {isSendingCode ? '发送中...' : '获取验证码'}
              {!isSendingCode && <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />}
            </button>
          </form>
        )}

        {step === 'verify' && (
          <form className="space-y-6" onSubmit={handleVerifyCode}>
            <div className="space-y-4">
              <div className="flex gap-2">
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
                    autoFocus
                  />
                </div>
                <button
                  type="button"
                  disabled={countdown > 0 || isSendingCode}
                  onClick={() => {
                    void handleSendCode()
                  }}
                  className={`px-4 rounded-xl font-medium text-sm transition-all whitespace-nowrap min-w-25 ${
                    countdown > 0 || isSendingCode
                      ? 'bg-stone/10 text-stone cursor-not-allowed'
                      : 'bg-charcoal text-white hover:bg-stone-800 active:scale-95 shadow-lg shadow-charcoal/10'
                  }`}
                >
                  {isSendingCode ? '发送中...' : countdown > 0 ? `${countdown}s` : '重新发送'}
                </button>
              </div>
            </div>

            <button className="w-full bg-charcoal text-white rounded-xl py-3.5 font-medium hover:bg-stone-900 active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-lg shadow-charcoal/20 group">
              验证
              <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </form>
        )}

        {step === 'reset' && (
          <form className="space-y-6" onSubmit={handleResetPassword}>
            <div className="space-y-1.5 animate-fade-in">
              <label className="text-xs font-bold text-charcoal uppercase tracking-wider ml-1">新密码</label>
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

            <div className="space-y-1.5 animate-fade-in delay-100">
              <label className="text-xs font-bold text-charcoal uppercase tracking-wider ml-1">确认新密码</label>
              <div className="relative group">
                <Lock
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-stone/50 group-focus-within:text-charcoal transition-colors"
                  size={18}
                />
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  placeholder="••••••••"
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
              className={`w-full rounded-xl py-3.5 font-medium transition-all flex items-center justify-center gap-2 shadow-lg shadow-charcoal/20 group ${
                isSubmitting
                  ? 'bg-stone-400 text-white cursor-not-allowed shadow-stone/20'
                  : 'bg-charcoal text-white hover:bg-stone-900 active:scale-[0.98]'
              }`}
            >
              {isSubmitting ? '提交中...' : '确认修改'}
              {!isSubmitting && <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
