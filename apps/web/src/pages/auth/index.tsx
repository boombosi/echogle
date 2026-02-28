import { useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import LoginForm from './components/LoginForm'
import RegisterForm from './components/RegisterForm'
import type { AuthMode } from './types'

const AUTH_MODES: AuthMode[] = ['login', 'register']

const MODE_LABELS: Record<AuthMode, string> = {
  login: '登录',
  register: '注册',
}

function resolveAuthMode(mode: string | null): AuthMode {
  if (mode === 'register') {
    return mode
  }
  return 'login'
}

export default function AuthPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const mode = searchParams.get('mode')
  const resolvedMode = resolveAuthMode(mode)

  useEffect(() => {
    // URL 中 mode 缺失或非法时，统一回写为 login，保证地址与视图一致。
    if (mode === resolvedMode) return
    setSearchParams({ mode: resolvedMode }, { replace: true })
  }, [mode, resolvedMode, setSearchParams])

  const switchMode = (nextMode: AuthMode) => {
    setSearchParams({ mode: nextMode })
  }

  return (
    <div className="min-h-screen bg-cream flex flex-col justify-center items-center p-4">
      <div className="bg-white w-full max-w-md rounded-3xl p-8 shadow-xl shadow-stone/5 border border-stone/10 animate-fade-in-up">
        <div className="flex bg-sand/30 p-1 rounded-xl mb-8 relative">
          <div
            className={`absolute top-1 bottom-1 w-1/2 bg-white rounded-lg shadow-sm transition-all duration-300 ease-out ${
              resolvedMode === 'login' ? 'left-1' : 'left-[calc(50%-4px)] translate-x-1'
            }`}
          />
          {AUTH_MODES.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => switchMode(item)}
              className={`flex-1 relative z-10 text-sm font-medium py-2.5 transition-colors text-center ${
                resolvedMode === item ? 'text-charcoal' : 'text-stone hover:text-charcoal'
              }`}
            >
              {MODE_LABELS[item]}
            </button>
          ))}
        </div>

        {resolvedMode === 'login' && <LoginForm />}
        {resolvedMode === 'register' && <RegisterForm />}

        {/*<div className="mt-8 pt-6 border-t border-stone/10 text-center">*/}
        {/*  <p className="text-xs text-stone/40 max-w-xs mx-auto">*/}
        {/*    点击继续即表示您同意我们的*/}
        {/*    <a href="#" className="hover:text-stone underline">*/}
        {/*      服务条款*/}
        {/*    </a>*/}
        {/*    和*/}
        {/*    <a href="#" className="hover:text-stone underline">*/}
        {/*      隐私政策*/}
        {/*    </a>*/}
        {/*  </p>*/}
        {/*</div>*/}
      </div>
    </div>
  )
}
