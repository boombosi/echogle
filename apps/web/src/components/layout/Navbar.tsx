import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ChevronDown, Github, LogOut, Menu } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { GITHUB_URL } from '@/config/site'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetClose,
} from '@/components/ui/sheet'

interface NavbarAuthState {
  isLoggedIn: boolean
  nickname: string
  email: string
}

/**
 * 读取并规范本地登录态，避免空白字符串导致误判。
 */
function getNavbarAuthState(): NavbarAuthState {
  const token = localStorage.getItem('token')?.trim() || ''
  const userId = localStorage.getItem('userId')?.trim() || ''
  const nickname = localStorage.getItem('nickname')?.trim() || ''
  const email = localStorage.getItem('email')?.trim() || ''

  return {
    isLoggedIn: Boolean(token && userId),
    nickname: nickname || '学习者',
    email,
  }
}

/**
 * 顶部导航栏组件：包含 Logo、桌面菜单和移动端菜单。
 */
export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [authState, setAuthState] = useState<NavbarAuthState>(() => getNavbarAuthState())
  const location = useLocation()
  const navigate = useNavigate()
  const userMenuRef = useRef<HTMLDivElement | null>(null)

  // 判断当前路径是否激活，用于样式显示。
  const isActive = (path: string) => location.pathname === path
  const isArticlesActive = location.pathname === '/articles' || location.pathname.startsWith('/articles/')
  const isWordBooksActive = location.pathname === '/word-books' || location.pathname.startsWith('/word-books/')
  const avatarLetter = authState.nickname.charAt(0).toUpperCase()

  useEffect(() => {
    // 同路径变化后同步登录态，避免状态显示滞后。
    setAuthState(getNavbarAuthState())
  }, [location.pathname])

  useEffect(() => {
    // 跨标签页登录态变更时，同步更新导航栏。
    const handleStorage = () => {
      setAuthState(getNavbarAuthState())
    }
    window.addEventListener('storage', handleStorage)

    return () => {
      window.removeEventListener('storage', handleStorage)
    }
  }, [])

  useEffect(() => {
    if (!userMenuOpen) return

    // 点击用户菜单外部区域时关闭下拉，避免悬浮层残留。
    const handleOutsideClick = (event: MouseEvent) => {
      if (!userMenuRef.current) return
      if (userMenuRef.current.contains(event.target as Node)) return
      setUserMenuOpen(false)
    }

    document.addEventListener('mousedown', handleOutsideClick)
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick)
    }
  }, [userMenuOpen])

  const handleLogout = () => {
    // 清空登录态相关字段，避免后续请求携带失效身份。
    localStorage.removeItem('token')
    localStorage.removeItem('userId')
    localStorage.removeItem('nickname')
    localStorage.removeItem('email')

    setAuthState(getNavbarAuthState())
    setUserMenuOpen(false)
    setMenuOpen(false)
    navigate('/auth/login')
  }

  return (
    <nav className="sticky top-0 z-50 bg-cream/95 backdrop-blur-md border-b border-charcoal/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo 区域 */}
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-charcoal rounded-lg flex items-center justify-center text-white font-serif italic text-xl">
              E
            </div>
            <span className="font-bold text-xl tracking-tight">Echogle</span>
          </Link>

          {/* 桌面端导航链接 */}
          <div className="hidden md:flex items-center space-x-8">
            <Link
              to="/articles"
              className={`font-medium text-[15px] transition-colors ${isArticlesActive ? 'text-charcoal' : 'text-stone hover:text-charcoal'}`}
            >
              文章阅读
            </Link>
            <Link
              to="/word-books"
              className={`font-medium text-[15px] transition-colors ${isWordBooksActive ? 'text-charcoal' : 'text-stone hover:text-charcoal'}`}
            >
              我的单词本
            </Link>
            <Link
              to="/stats"
              className={`font-medium text-[15px] transition-colors ${isActive('/stats') ? 'text-charcoal' : 'text-stone hover:text-charcoal'}`}
            >
              学习数据
            </Link>
            <div className="h-4 w-px bg-charcoal/20" />
            {authState.isLoggedIn ? (
              <div className="relative" ref={userMenuRef}>
                <button
                  type="button"
                  onClick={() => setUserMenuOpen(prev => !prev)}
                  className="flex items-center gap-2 focus-visible:outline-none"
                  aria-label="打开用户菜单"
                >
                  <div className="h-10 w-10 rounded-full bg-stone/20 overflow-hidden ring-2 ring-transparent hover:ring-accent/20 transition-all flex items-center justify-center text-sm font-semibold text-charcoal">
                    {avatarLetter}
                  </div>
                  <ChevronDown size={14} className={`text-stone transition-transform duration-200 ${userMenuOpen ? 'rotate-180' : ''}`} />
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-lg shadow-lg border border-stone/10 py-1 z-30 animate-in fade-in zoom-in-95 duration-200">
                    <div className="px-3 py-2 border-b border-stone/5">
                      <p className="text-sm font-medium leading-none text-charcoal">{authState.nickname}</p>
                      <p className="text-xs leading-none text-stone/60 mt-1">{authState.email || '已登录用户'}</p>
                    </div>

                    <div className="border-t border-stone/5 py-1">
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full text-left px-3 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                      >
                        <LogOut size={14} />
                        退出登录
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link to="/auth/login">
                <Button className="rounded-lg px-5">
                  登录
                </Button>
              </Link>
            )}
            {/* GitHub 开源仓库入口 */}
            <Button
              asChild
              variant="outline"
              className="gap-2 rounded-lg px-4 text-charcoal"
            >
              <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
                <Github className="h-4 w-4" />
                GitHub 开源
              </a>
            </Button>
          </div>

          {/* 移动端菜单按钮（抽屉） */}
          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden text-charcoal"
              onClick={() => setMenuOpen(true)}
              aria-label="打开菜单"
            >
              <Menu className="h-6 w-6" />
            </Button>

            <SheetContent side="right" className="bg-cream w-[280px]">
              <SheetHeader>
                <SheetTitle className="text-left">
                  <Link to="/" onClick={() => setMenuOpen(false)} className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-charcoal rounded-lg flex items-center justify-center text-white font-serif italic text-xl">
                      E
                    </div>
                    <span className="font-bold text-xl tracking-tight">Echogle</span>
                  </Link>
                </SheetTitle>
              </SheetHeader>

              {/* 移动端导航列表 */}
              <div className="px-4 py-4 space-y-3">
                <SheetClose asChild>
                  <Link
                    to="/articles"
                    className={`block w-full text-left px-3 py-2 rounded-md text-base font-medium ${isArticlesActive ? 'text-charcoal bg-sand/50' : 'text-stone'}`}
                  >
                    文章阅读
                  </Link>
                </SheetClose>
                <SheetClose asChild>
                  <Link
                    to="/word-books"
                    className={`block w-full text-left px-3 py-2 rounded-md text-base font-medium ${isWordBooksActive ? 'text-charcoal bg-sand/50' : 'text-stone'}`}
                  >
                    我的单词本
                  </Link>
                </SheetClose>
                <SheetClose asChild>
                  <Link
                    to="/stats"
                    className={`block w-full text-left px-3 py-2 rounded-md text-base font-medium ${isActive('/stats') ? 'text-charcoal bg-sand/50' : 'text-stone'}`}
                  >
                    学习数据
                  </Link>
                </SheetClose>
                {/* GitHub 开源仓库入口 */}
                <SheetClose asChild>
                  <a
                    href={GITHUB_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex w-full items-center gap-2 px-3 py-2 rounded-md text-base font-medium text-stone hover:text-charcoal"
                  >
                    <Github className="h-4 w-4" />
                    GitHub 开源
                  </a>
                </SheetClose>
                <div className="border-t border-charcoal/10 my-2" />
                {authState.isLoggedIn ? (
                  <div className="space-y-3">
                    <div className="px-3 py-2 rounded-lg bg-sand/50">
                      <p className="text-sm font-medium text-charcoal">{authState.nickname}</p>
                      <p className="text-xs text-stone mt-1">{authState.email || '已登录用户'}</p>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={handleLogout}
                      className="w-full justify-start px-3 text-base font-medium text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      <LogOut size={16} className="mr-2" />
                      退出登录
                    </Button>
                  </div>
                ) : (
                  <Link to="/auth/login" className="w-full">
                    <Button variant="ghost" className="w-full justify-start px-3 text-base font-medium text-stone">
                      登录
                    </Button>
                  </Link>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </nav>
  )
}
