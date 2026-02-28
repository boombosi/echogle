import { useEffect, useState } from 'react'
import { getLearningStatsOverview } from '@/api/learningStats'
import type { LearningStatsOverview } from '@/types'
import OverviewCards from './components/OverviewCards'
import WeeklyActivityChart from './components/WeeklyActivityChart'

/**
 * 学习数据页。
 */
export default function LearningStatsPage() {
  const [overview, setOverview] = useState<LearningStatsOverview | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  useEffect(() => {
    let ignore = false

    const loadOverview = async () => {
      setIsLoading(true)
      setErrorMessage(null)
      try {
        const data = await getLearningStatsOverview()
        if (ignore) {
          return
        }
        setOverview(data)
      } catch (error) {
        if (ignore) {
          return
        }
        setOverview(null)
        setErrorMessage('学习数据加载失败，请稍后重试')
        console.error('获取学习数据失败:', error)
      } finally {
        if (!ignore) {
          setIsLoading(false)
        }
      }
    }

    void loadOverview()
    return () => {
      ignore = true
    }
  }, [])

  return (
    <div className="min-h-screen bg-cream py-12">
      <div className="max-w-4xl mx-auto px-6 space-y-8">
        <header className="mb-8">
          <h1 className="text-3xl font-serif text-charcoal mb-2">学习数据</h1>
          <p className="text-stone">让每一次进步都看得见。</p>
        </header>

        {errorMessage && (
          <div className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-4 py-3">
            {errorMessage}
          </div>
        )}

        {isLoading && (
          <div className="text-sm text-stone bg-sand rounded-lg px-4 py-3">
            学习数据加载中...
          </div>
        )}

        {overview && (
          <>
            <OverviewCards
              totalLearningMinutes={overview.totalLearningMinutes}
              totalMasteredWords={overview.totalMasteredWords}
              totalCompletedArticles={overview.totalCompletedArticles}
            />

            <WeeklyActivityChart
              recent7Days={overview.recent7Days}
              recent7DaysTotalMinutes={overview.recent7DaysTotalMinutes}
            />
          </>
        )}
      </div>
    </div>
  )
}
