import { useEffect, type ReactElement } from 'react'
import { Navigate, Outlet, createBrowserRouter, useLocation } from 'react-router-dom'
import Footer from '@/components/layout/Footer'
import Navbar from '@/components/layout/Navbar'
import { stopExclusivePlayback } from '@/lib/audio/exclusivePlaybackManager'
import AdminArticleImportPage from '@/pages/admin/article-import'
import ArticleDetailPage from '@/pages/article-detail'
import ArticlesPage from '@/pages/articles'
import AuthPage from '@/pages/auth'
import ForgotPasswordPage from '@/pages/forgot-password'
import LearningStatsPage from '@/pages/learning-stats'
import WordBookDetailPage from '@/pages/word-book-detail'
import WordBooksPage from '@/pages/word-books'
import LandingPage from '@/pages/landing'
import TestTranslateUIPage from '@/pages/test'
import QuizDemoPage from '@/pages/quiz-demo'

function isLoggedIn(): boolean {
  const token = localStorage.getItem('token')?.trim() ?? ''
  const userId = localStorage.getItem('userId')?.trim() ?? ''
  return Boolean(token && userId)
}

function RequireAuth({ children }: { children: ReactElement }) {
  if (!isLoggedIn()) {
    return <Navigate to="/auth/login?mode=login" replace />
  }
  return children
}

function RequireGuest({ children }: { children: ReactElement }) {
  if (isLoggedIn()) {
    return <Navigate to="/articles" replace />
  }
  return children
}

function AppLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-cream text-charcoal">
      <Navbar />
      <main className="flex-grow">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}

function AudioRouteBoundary() {
  const location = useLocation()

  useEffect(() => {
    // 路由变化时统一停音，避免跨页面残留播放。
    stopExclusivePlayback()
    return () => {
      stopExclusivePlayback()
    }
  }, [location.pathname, location.search, location.hash])

  return <Outlet />
}

const router = createBrowserRouter([
  {
    element: <AudioRouteBoundary />,
    children: [
      {
        path: '/',
        element: <AppLayout />,
        children: [
          {
            index: true,
            element: <Navigate to="/landing" replace />,
          },
          {
            path: 'landing',
            element: <LandingPage />,
          },
          {
            element: (
              <RequireAuth>
                <Outlet />
              </RequireAuth>
            ),
            children: [
              {
                path: 'articles',
                element: <ArticlesPage />,
              },
              {
                path: 'articles/:id',
                element: <ArticleDetailPage />,
              },
              {
                path: 'word-books',
                element: <WordBooksPage />,
              },
              {
                path: 'word-books/:id',
                element: <WordBookDetailPage />,
              },
              {
                path: 'stats',
                element: <LearningStatsPage />,
              },
              {
                path: 'admin/article-import',
                element: <AdminArticleImportPage />,
              },
            ],
          },
        ],
      },
      {
        path: '/auth/login',
        element: (
          <RequireGuest>
            <AuthPage />
          </RequireGuest>
        ),
      },
      {
        path: '/auth/forgot-password',
        element: (
          <RequireGuest>
            <ForgotPasswordPage />
          </RequireGuest>
        ),
      },
      {
        path: '/test',
        element: <TestTranslateUIPage />,
      },
      {
        path: '/quiz-demo',
        element: <QuizDemoPage />,
      },
      {
        path: '*',
        element: <Navigate to="/" replace />,
      },
    ],
  },
])

export default router
