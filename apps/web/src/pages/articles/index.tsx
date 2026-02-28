import { useEffect, useMemo, useState } from 'react'
import {
  favoriteArticle,
  getArticleList,
  getCategoryList,
  getDifficultyList,
  unfavoriteArticle,
  type ArticleListItem,
  type GetArticleListRequest,
} from '@/api/article'
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination'
import { useDict } from '@/context/DictContext'
import type { ArticleCategory, ArticleDifficulty } from '@/types'
import ArticleFilter from './components/ArticleFilter'
import ArticleGrid from './components/ArticleGrid'

const DEFAULT_PAGE = 1
const DEFAULT_PAGE_SIZE = 20

type PageToken = number | 'left-ellipsis' | 'right-ellipsis'

/**
 * 生成分页展示序列：保留首尾页、当前页邻近页以及省略号。
 */
function buildPageTokens(currentPage: number, totalPages: number): PageToken[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1)
  }

  const tokens: PageToken[] = [1]
  const start = Math.max(2, currentPage - 1)
  const end = Math.min(totalPages - 1, currentPage + 1)

  if (start > 2) {
    tokens.push('left-ellipsis')
  }

  for (let page = start; page <= end; page += 1) {
    tokens.push(page)
  }

  if (end < totalPages - 1) {
    tokens.push('right-ellipsis')
  }

  tokens.push(totalPages)
  return tokens
}

/**
 * 文章列表页：负责筛选状态、分页请求与收藏交互。
 */
export default function ArticlesPage() {
  const { setDictData } = useDict()
  const [categories, setCategories] = useState<ArticleCategory[]>([])
  const [difficulties, setDifficulties] = useState<ArticleDifficulty[]>([])
  const [selectedCategory, setSelectedCategory] = useState('')
  const [selectedDifficulty, setSelectedDifficulty] = useState('')
  const [showFavoriteOnly, setShowFavoriteOnly] = useState(false)
  const [articles, setArticles] = useState<ArticleListItem[]>([])
  const [currentPage, setCurrentPage] = useState(DEFAULT_PAGE)
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [isLoadingArticles, setIsLoadingArticles] = useState(false)
  const [articleListError, setArticleListError] = useState<string | null>(null)
  const [pendingFavoriteIds, setPendingFavoriteIds] = useState<Set<string>>(new Set())
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let ignore = false

    const fetchDict = async () => {
      try {
        const [categoryData, difficultyData] = await Promise.all([
          getCategoryList(),
          getDifficultyList(),
        ])
        if (ignore) return

        setCategories(categoryData)
        setDifficulties(difficultyData)
        setDictData({
          categories: categoryData,
          difficulties: difficultyData,
        })
        setSelectedCategory(categoryData[0]?.code ?? '')
        setSelectedDifficulty(difficultyData[0]?.code ?? '')
      } catch (error) {
        if (ignore) return
        setArticleListError('获取筛选条件失败，请稍后重试')
        console.error('获取筛选条件失败:', error)
      }
    }

    void fetchDict()
    return () => {
      ignore = true
    }
  }, [setDictData])

  useEffect(() => {
    if (!selectedCategory || !selectedDifficulty) return
    let ignore = false

    const fetchArticlePage = async () => {
      setIsLoadingArticles(true)
      setArticleListError(null)

      const params: GetArticleListRequest = {
        page: currentPage,
        pageSize: DEFAULT_PAGE_SIZE,
        categoryCode: selectedCategory,
        difficultyCode: selectedDifficulty,
        isFavorite: showFavoriteOnly ? true : null,
      }

      try {
        const pageResult = await getArticleList(params)
        if (ignore) return

        const current = pageResult.current
        const size = pageResult.size
        const totalCount = pageResult.total
        const safeSize = size > 0 ? size : DEFAULT_PAGE_SIZE
        const pageCount = Math.max(1, Math.ceil(totalCount / safeSize))

        setArticles(pageResult.data)
        setTotal(totalCount)
        setTotalPages(pageCount)

        if (current > pageCount) {
          setCurrentPage(pageCount)
        } else if (current !== currentPage) {
          setCurrentPage(current)
        }
      } catch (error) {
        if (ignore) return
        setArticles([])
        setTotal(0)
        setTotalPages(1)
        setArticleListError('获取文章列表失败，请稍后重试')
        console.error('获取文章列表失败:', error)
      } finally {
        if (!ignore) {
          setIsLoadingArticles(false)
        }
      }
    }

    void fetchArticlePage()
    return () => {
      ignore = true
    }
  }, [currentPage, reloadKey, selectedCategory, selectedDifficulty, showFavoriteOnly])

  const pageTokens = useMemo(() => buildPageTokens(currentPage, totalPages), [currentPage, totalPages])

  /**
   * 筛选变化统一重置到第一页，避免筛选后停留在高页码导致空页。
   */
  const handleCategoryChange = (value: string) => {
    setSelectedCategory(value)
    setCurrentPage(DEFAULT_PAGE)
  }

  const handleDifficultyChange = (value: string) => {
    setSelectedDifficulty(value)
    setCurrentPage(DEFAULT_PAGE)
  }

  const handleToggleFavoriteOnly = (value: boolean) => {
    setShowFavoriteOnly(value)
    setCurrentPage(DEFAULT_PAGE)
  }

  const handleToggleFavorite = async (articleId: string, currentIsFavorite: boolean) => {
    if (pendingFavoriteIds.has(articleId)) return

    setPendingFavoriteIds((prev) => {
      const next = new Set(prev)
      next.add(articleId)
      return next
    })

    try {
      if (currentIsFavorite) {
        await unfavoriteArticle(articleId)
      } else {
        await favoriteArticle(articleId)
      }

      const shouldRemoveInFavoriteMode = showFavoriteOnly && currentIsFavorite
      setArticles((prev) => {
        if (shouldRemoveInFavoriteMode) {
          return prev.filter(item => String(item.id) !== articleId)
        }
        return prev.map(item => {
          if (String(item.id) !== articleId) return item
          return {
            ...item,
            isFavorite: !currentIsFavorite,
          }
        })
      })

      if (shouldRemoveInFavoriteMode) {
        setTotal(prev => Math.max(0, prev - 1))
        if (articles.length === 1 && currentPage > DEFAULT_PAGE) {
          setCurrentPage(prev => Math.max(DEFAULT_PAGE, prev - 1))
        } else {
          setReloadKey(prev => prev + 1)
        }
      }
    } catch (error) {
      console.error('切换文章收藏状态失败:', error)
    } finally {
      setPendingFavoriteIds((prev) => {
        const next = new Set(prev)
        next.delete(articleId)
        return next
      })
    }
  }

  return (
    <div className="p-4 md:p-8 lg:p-12 max-w-7xl mx-auto w-full space-y-8 md:space-y-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-3xl md:text-5xl font-serif font-bold mb-3 md:mb-4 tracking-tight">
            阅读 & 学习
          </h1>
          <p className="text-stone text-base md:text-lg max-w-xl leading-relaxed">
            精选英语文章，沉浸式阅读体验，在语境中自然掌握词汇。
          </p>
        </div>

        <ArticleFilter
          categories={categories}
          difficulties={difficulties}
          selectedCategory={selectedCategory}
          selectedDifficulty={selectedDifficulty}
          showFavoriteOnly={showFavoriteOnly}
          onCategoryChange={handleCategoryChange}
          onDifficultyChange={handleDifficultyChange}
          onToggleFavorite={handleToggleFavoriteOnly}
        />
      </div>

      {articleListError && (
        <div className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-4 py-3">
          {articleListError}
        </div>
      )}

      {isLoadingArticles && articles.length === 0 && (
        <div className="text-sm text-stone bg-sand rounded-lg px-4 py-3">
          文章加载中...
        </div>
      )}

      <ArticleGrid
        articles={articles}
        pendingFavoriteIds={pendingFavoriteIds}
        onToggleFavorite={handleToggleFavorite}
      />

      {totalPages > 1 && (
        <div className="flex flex-col items-center gap-3">
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  href="#"
                  onClick={(event) => {
                    event.preventDefault()
                    if (isLoadingArticles || currentPage <= 1) return
                    setCurrentPage(prev => prev - 1)
                  }}
                  className={currentPage <= 1 || isLoadingArticles ? 'pointer-events-none opacity-50' : ''}
                />
              </PaginationItem>

              {pageTokens.map(token => {
                if (token === 'left-ellipsis' || token === 'right-ellipsis') {
                  return (
                    <PaginationItem key={token}>
                      <PaginationEllipsis />
                    </PaginationItem>
                  )
                }

                return (
                  <PaginationItem key={token}>
                    <PaginationLink
                      href="#"
                      isActive={token === currentPage}
                      onClick={(event) => {
                        event.preventDefault()
                        if (isLoadingArticles || token === currentPage) return
                        setCurrentPage(token)
                      }}
                    >
                      {token}
                    </PaginationLink>
                  </PaginationItem>
                )
              })}

              <PaginationItem>
                <PaginationNext
                  href="#"
                  onClick={(event) => {
                    event.preventDefault()
                    if (isLoadingArticles || currentPage >= totalPages) return
                    setCurrentPage(prev => prev + 1)
                  }}
                  className={currentPage >= totalPages || isLoadingArticles ? 'pointer-events-none opacity-50' : ''}
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>

          <p className="text-xs text-stone/70">
            第 {currentPage} / {totalPages} 页，共 {total} 篇
          </p>
        </div>
      )}
    </div>
  )
}
