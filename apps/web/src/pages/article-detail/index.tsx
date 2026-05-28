import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  getArticleDetail,
  updateArticleProgress,
  type ArticleDetail,
} from '@/api/article'
import useLearningDurationReporter from '@/hooks/useLearningDurationReporter'
import { queryDictionary } from '@/api/dictionary'
import { getWordBookList } from '@/api/wordBook'
import { useDict } from '@/context/DictContext'
import type { DictionaryEntry, LexicalDictionary, LexicalItem, WordBook } from '@/types'
import ArticleContent from './components/ArticleContent'
import ArticleHeader from './components/ArticleHeader'
import FloatingTranslationCard from './components/FloatingTranslationCard'
import ReadingSettings from '@/components/article/ReadingSettings'
import ComprehensionQuiz from '@/components/quiz/ComprehensionQuiz'
import type { QuizLayout, ArticleQuiz } from '@/types'
import quizData from '@/data/quiz-data.json'

const READ_PROGRESS_THROTTLE_MS = 5000
const READ_PROGRESS_COMPLETE_THRESHOLD = 95
const READ_PROGRESS_MIN = 0
const READ_PROGRESS_MAX = 100

function normalizeReadProgress(progress: number): number {
  const roundedProgress = Math.round(progress)
  const clampedProgress = Math.min(READ_PROGRESS_MAX, Math.max(READ_PROGRESS_MIN, roundedProgress))
  if (clampedProgress >= READ_PROGRESS_COMPLETE_THRESHOLD) return READ_PROGRESS_MAX
  return clampedProgress
}

function toLexicalDictionary(entry: DictionaryEntry, itemType: LexicalItem['itemType']): LexicalDictionary {
  return {
    phonetics: itemType === 'word' ? entry.phonetics : undefined,
    senses: entry.senses,
    wordForms: itemType === 'word' ? entry.wordForms : [],
  }
}

function buildAnnotationWithDictionary(annotation: LexicalItem, entry: DictionaryEntry): LexicalItem {
  return {
    ...annotation,
    dictionary: toLexicalDictionary(entry, annotation.itemType),
  }
}

/**
 * 文章详情页容器。
 */
export default function ArticleDetailPage() {
  const { categories, difficulties } = useDict()
  const { id } = useParams()
  const contentRef = useRef<HTMLDivElement>(null)
  const lastSentProgressRef = useRef(0)
  const maxProgressRef = useRef(0)
  const reportTimerRef = useRef<number | null>(null)
  const isReportingRef = useRef(false)
  const dictionaryCacheRef = useRef<Record<string, DictionaryEntry>>({})

  const [expandedTranslations, setExpandedTranslations] = useState<Record<string, boolean>>({})
  const [activeAnnotation, setActiveAnnotation] = useState<LexicalItem | null>(null)
  const [cardPosition, setCardPosition] = useState<{ top: number; left: number } | null>(null)
  const [isDictionaryLoading, setIsDictionaryLoading] = useState(false)
  const [articleDetail, setArticleDetail] = useState<ArticleDetail | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [wordBooks, setWordBooks] = useState<WordBook[]>([])
  const [quizLayout, setQuizLayout] = useState<QuizLayout>(() => {
    const stored = localStorage.getItem('echogle-quiz-layout')
    return stored === 'side' ? 'side' : 'bottom'
  })
  const [quiz, setQuiz] = useState<ArticleQuiz | null>(null)

  useEffect(() => {
    const articleId = typeof id === 'string' ? id.trim() : ''
    if (articleId && (quizData as ArticleQuiz).articleId === articleId) {
      setQuiz(quizData as ArticleQuiz)
    } else {
      setQuiz(null)
    }
  }, [id])

  useLearningDurationReporter({
    sourceType: 'article',
    enabled: Boolean(articleDetail),
  })

  const defaultWordBookId = useMemo(() => wordBooks.find((wb) => wb.isDefault)?.id ?? null, [wordBooks])

  useEffect(() => {
    let ignore = false
    void getWordBookList().then((list) => {
      if (!ignore) setWordBooks(list)
    }).catch(() => {})
    return () => { ignore = true }
  }, [])

  useEffect(() => {
    let ignore = false
    const articleId = typeof id === 'string' ? id.trim() : ''

    if (!articleId) {
      setArticleDetail(null)
      setErrorMessage('文章参数无效')
      setIsLoading(false)
      return
    }

    const fetchArticleDetail = async () => {
      setIsLoading(true)
      setErrorMessage(null)

      try {
        const detail = await getArticleDetail(articleId)
        if (ignore) return
        setArticleDetail(detail)
      } catch (error) {
        if (ignore) return
        setArticleDetail(null)
        setErrorMessage('文章加载失败，请稍后重试')
        console.error('获取文章详情失败:', error)
      } finally {
        if (!ignore) {
          setIsLoading(false)
        }
      }
    }

    void fetchArticleDetail()
    return () => {
      ignore = true
    }
  }, [id])

  useEffect(() => {
    setExpandedTranslations({})
    setActiveAnnotation(null)
    setCardPosition(null)
    setIsDictionaryLoading(false)
    dictionaryCacheRef.current = {}
    lastSentProgressRef.current = 0
    maxProgressRef.current = 0
    isReportingRef.current = false

    if (reportTimerRef.current !== null) {
      window.clearTimeout(reportTimerRef.current)
      reportTimerRef.current = null
    }
  }, [articleDetail?.id])

  useEffect(() => {
    const articleId = typeof id === 'string' ? id.trim() : ''
    if (!articleId || !articleDetail) return

    let disposed = false

    const clearReportTimer = () => {
      if (reportTimerRef.current === null) return
      window.clearTimeout(reportTimerRef.current)
      reportTimerRef.current = null
    }

    const calcCurrentProgress = (): number => {
      const contentElement = contentRef.current
      if (!contentElement) return 0

      const contentRect = contentElement.getBoundingClientRect()
      const contentTop = contentRect.top + window.scrollY
      const contentHeight = contentElement.offsetHeight
      if (contentHeight <= 0) return 0

      const visibleBottom = window.scrollY + window.innerHeight
      const readPixels = Math.min(contentHeight, Math.max(0, visibleBottom - contentTop))
      return normalizeReadProgress((readPixels / contentHeight) * 100)
    }

    const collectProgress = () => {
      const currentProgress = calcCurrentProgress()
      maxProgressRef.current = Math.max(maxProgressRef.current, currentProgress)
    }

    const reportProgress = async (forceTimestampSync = false) => {
      if (isReportingRef.current) return
      const candidateProgress = maxProgressRef.current
      const hasProgressIncrease = candidateProgress > lastSentProgressRef.current
      if (!hasProgressIncrease && !forceTimestampSync) return

      isReportingRef.current = true
      try {
        await updateArticleProgress(articleId, {
          progress: candidateProgress,
          lastReadTime: new Date().toISOString().slice(0, 19),
        })
        if (!disposed && hasProgressIncrease) {
          lastSentProgressRef.current = candidateProgress
        }
      } catch (error) {
        console.warn('上报文章阅读进度失败:', error)
      } finally {
        if (!disposed) {
          isReportingRef.current = false
        }
      }
    }

    const scheduleReport = () => {
      if (reportTimerRef.current !== null) return
      reportTimerRef.current = window.setTimeout(() => {
        reportTimerRef.current = null
        void reportProgress()
      }, READ_PROGRESS_THROTTLE_MS)
    }

    const handleProgressChange = () => {
      collectProgress()
      if (maxProgressRef.current <= lastSentProgressRef.current) return
      scheduleReport()
    }

    const flushProgress = () => {
      collectProgress()
      clearReportTimer()
      // 页面离开或切后台时允许仅同步 lastReadTime。
      void reportProgress(true)
    }

    const handleVisibilityChange = () => {
      if (document.visibilityState !== 'hidden') return
      flushProgress()
    }

    window.addEventListener('scroll', handleProgressChange, { passive: true })
    window.addEventListener('resize', handleProgressChange)
    window.addEventListener('pagehide', flushProgress)
    document.addEventListener('visibilitychange', handleVisibilityChange)

    handleProgressChange()

    return () => {
      disposed = true
      window.removeEventListener('scroll', handleProgressChange)
      window.removeEventListener('resize', handleProgressChange)
      window.removeEventListener('pagehide', flushProgress)
      document.removeEventListener('visibilitychange', handleVisibilityChange)

      collectProgress()
      clearReportTimer()
      void reportProgress(true)
    }
  }, [id, articleDetail])

  const toggleTranslation = (paragraphId: string) => {
    setExpandedTranslations((prev) => ({
      ...prev,
      [paragraphId]: !prev[paragraphId],
    }))
  }

  const handleAnnotationClick = async (annotation: LexicalItem, rect: DOMRect) => {
    setCardPosition({
      top: rect.bottom + window.scrollY + 8,
      left: rect.left + window.scrollX + rect.width / 2,
    })

    const dictKey = annotation.term.trim().toLowerCase()
    const cached = dictionaryCacheRef.current[dictKey]
    if (cached) {
      setActiveAnnotation(buildAnnotationWithDictionary(annotation, cached))
      setIsDictionaryLoading(false)
      return
    }

    setActiveAnnotation(annotation)
    setIsDictionaryLoading(true)

    try {
      const dictEntry = await queryDictionary(annotation.term)
      dictionaryCacheRef.current[dictKey] = dictEntry
      setActiveAnnotation((prev) => {
        if (!prev) return prev
        if (prev.id !== annotation.id || prev.itemType !== annotation.itemType) {
          return prev
        }
        return buildAnnotationWithDictionary(annotation, dictEntry)
      })
    } catch (error) {
      console.warn('查询词典失败:', error)
    } finally {
      setIsDictionaryLoading(false)
    }
  }

  const handleLayoutChange = (layout: QuizLayout) => {
    setQuizLayout(layout)
    localStorage.setItem('echogle-quiz-layout', layout)
  }

  if (isLoading) {
    return (
      <div className="p-8 max-w-3xl mx-auto text-center py-20">
        <p className="text-lg text-stone">文章加载中...</p>
      </div>
    )
  }

  if (!articleDetail || errorMessage) {
    return (
      <div className="p-8 max-w-3xl mx-auto text-center py-20">
        <p className="text-xl text-stone">{errorMessage ?? '文章未找到'}</p>
        <Link to="/" className="text-charcoal underline mt-4 inline-block">返回文章列表</Link>
      </div>
    )
  }

  const categoryName = categories.find((item) => item.code === articleDetail.categoryCode)?.name ?? articleDetail.categoryCode
  const difficultyName = difficulties.find((item) => item.code === articleDetail.difficultyCode)?.name ?? articleDetail.difficultyCode

  return (
    <div className="p-4 md:p-8 lg:p-12 max-w-3xl mx-auto w-full pb-32">
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-stone hover:text-charcoal transition-colors mb-8 group text-sm"
      >
        <svg className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
        </svg>
        返回文章列表
      </Link>

      <ArticleHeader
        article={articleDetail}
        categoryName={categoryName}
        difficultyName={difficultyName}
      />

      <div className="flex items-center justify-end mb-4">
        <ReadingSettings
          currentLayout={quizLayout}
          onLayoutChange={handleLayoutChange}
          hasQuiz={quiz !== null}
        />
      </div>

      {quiz && quizLayout === 'side' ? (
        <>
          <div className="flex gap-6 items-start">
            <div className="flex-1 min-w-0">
              <ArticleContent
                article={articleDetail}
                contentRef={contentRef}
                expandedTranslations={expandedTranslations}
                activeAnnotation={activeAnnotation}
                onToggleTranslation={toggleTranslation}
                onAnnotationClick={(annotation, rect) => {
                  void handleAnnotationClick(annotation, rect)
                }}
              />
            </div>
            <div className="hidden lg:block w-80 flex-shrink-0 sticky top-24">
              <ComprehensionQuiz questions={quiz.questions} />
            </div>
          </div>
          <div className="block lg:hidden mt-8">
            <ComprehensionQuiz questions={quiz.questions} />
          </div>
        </>
      ) : (
        <>
          <ArticleContent
            article={articleDetail}
            contentRef={contentRef}
            expandedTranslations={expandedTranslations}
            activeAnnotation={activeAnnotation}
            onToggleTranslation={toggleTranslation}
            onAnnotationClick={(annotation, rect) => {
              void handleAnnotationClick(annotation, rect)
            }}
          />
          {quiz && (
            <div className="mt-8">
              <ComprehensionQuiz questions={quiz.questions} />
            </div>
          )}
        </>
      )}

      {activeAnnotation && cardPosition && (
        <FloatingTranslationCard
          annotation={activeAnnotation}
          onClose={() => {
            setActiveAnnotation(null)
            setCardPosition(null)
            setIsDictionaryLoading(false)
          }}
          position={cardPosition}
          isDictionaryLoading={isDictionaryLoading}
          wordBooks={wordBooks}
          defaultWordBookId={defaultWordBookId}
        />
      )}
    </div>
  )
}
