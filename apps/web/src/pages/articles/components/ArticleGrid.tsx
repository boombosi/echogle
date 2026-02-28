import ArticleCard from '@/components/article/ArticleCard'
import type { ArticleListItem } from '@/api/article'

interface ArticleGridProps {
  articles: ArticleListItem[]
  pendingFavoriteIds: Set<string>
  onToggleFavorite: (articleId: string, currentIsFavorite: boolean) => void
}

/**
 * 文章列表网格容器。
 */
export default function ArticleGrid({
  articles,
  pendingFavoriteIds,
  onToggleFavorite,
}: ArticleGridProps) {
  if (articles.length === 0) {
    return (
      <div className="text-center py-20 text-stone">
        <p className="text-lg">没有找到匹配的文章</p>
        <p className="text-sm mt-2">试试调整筛选条件</p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
      {articles.map(article => {
        const articleId = String(article.id)
        return (
          <ArticleCard
            key={article.id}
            article={article}
            favoriteLoading={pendingFavoriteIds.has(articleId)}
            onToggleFavorite={onToggleFavorite}
          />
        )
      })}
    </div>
  )
}
