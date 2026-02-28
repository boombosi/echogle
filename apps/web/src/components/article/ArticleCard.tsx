import { Link } from 'react-router-dom'
import { Bookmark } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { useDict } from '@/context/DictContext'
import type { ArticleListItem } from '@/api/article'
import ArticleCardFooter from './ArticleCardFooter'

interface ArticleCardProps {
  /** 直接复用文章列表接口返回类型，避免二次映射。 */
  article: ArticleListItem
  favoriteLoading: boolean
  onToggleFavorite: (articleId: string, currentIsFavorite: boolean) => void
}

const LAST_READ_TIME_PATTERN = /^(\d{4}-\d{2}-\d{2})[T ](\d{2}):(\d{2}):\d{2}$/

/**
 * 将后端秒级时间格式化为分钟精度展示。
 */
function formatLastReadTime(lastReadTime: string): string {
  const matchResult = lastReadTime.match(LAST_READ_TIME_PATTERN)
  if (!matchResult) return lastReadTime

  const [, datePart, hourPart, minutePart] = matchResult
  return `${datePart} ${hourPart}:${minutePart}`
}

/**
 * 将阅读进度限制在 0-100 区间，避免进度条超界。
 */
function clampReadProgress(readProgress = 0): number {
  return Math.min(100, Math.max(0, readProgress))
}

export default function ArticleCard({
  article,
  favoriteLoading,
  onToggleFavorite,
}: ArticleCardProps) {
  const { categories, difficulties } = useDict()
  const progress = clampReadProgress(article.readProgress)
  const lastReadTime = article.lastReadTime ?? ''
  const hasLastReadTime = lastReadTime.length > 0
  const hasReadingStatus = progress > 0 && hasLastReadTime
  const formattedLastReadTime = hasLastReadTime ? formatLastReadTime(lastReadTime) : ''
  const categoryName = categories.find(item => item.code === article.categoryCode)?.name ?? article.categoryCode
  const difficultyName = difficulties.find(item => item.code === article.difficultyCode)?.name ?? article.difficultyCode
  const isFavorite = Boolean(article.isFavorite)
  const articleId = String(article.id)

  return (
    <Link to={`/articles/${article.id}`}>
      <article className="bg-sand rounded-2xl p-6 md:p-8 flex flex-col h-full cursor-pointer group transition-transform duration-200 hover:-translate-y-1 active:scale-[0.99] border border-charcoal/5 relative overflow-hidden">
        {hasReadingStatus && (
          <div className="absolute top-0 left-0 w-full h-[3px] bg-charcoal/5">
            <div className="h-full bg-accent transition-all duration-700" style={{ width: `${progress}%` }} />
          </div>
        )}

        <button
          type="button"
          disabled={favoriteLoading}
          onClick={(event) => {
            event.preventDefault()
            event.stopPropagation()
            onToggleFavorite(articleId, isFavorite)
          }}
          className={`absolute top-6 right-6 p-2 rounded-full bg-white/0 hover:bg-white/50 transition-all ${
            isFavorite ? 'text-accent opacity-100' : 'text-stone hover:text-accent opacity-0 group-hover:opacity-100'
          } ${favoriteLoading ? 'pointer-events-none opacity-60' : ''}`}
        >
          <Bookmark size={20} fill={isFavorite ? 'currentColor' : 'none'} />
        </button>

        <div className="mb-4 md:mb-6 flex flex-col gap-3">
          <div className="h-4">
            {hasReadingStatus ? (
              <span className="block text-[10px] leading-4 font-medium text-stone/70 tracking-wider whitespace-nowrap overflow-hidden text-ellipsis">
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-accent animate-pulse mr-1.5 align-middle" />
                已读 {progress}% | {formattedLastReadTime}
              </span>
            ) : (
              <span aria-hidden="true" className="block h-4" />
            )}
          </div>

          <Badge
            variant="subtle"
            className="w-fit rounded-md uppercase tracking-wider text-[10px] font-bold px-2 py-0.5 bg-charcoal/5 text-charcoal/60 border-none"
          >
            {categoryName}
          </Badge>
        </div>

        <div className="mb-6 flex-grow">
          <h3 className="text-xl md:text-2xl font-bold mb-3 leading-tight group-hover:underline decoration-1 underline-offset-4 font-serif break-words [overflow-wrap:anywhere] line-clamp-2">
            {article.title}
          </h3>

          <p className="text-stone leading-relaxed text-sm md:text-base break-words [overflow-wrap:anywhere] line-clamp-2">
            {article.description}
          </p>
        </div>

        <ArticleCardFooter difficultyCode={article.difficultyCode} difficultyLabel={difficultyName} />
      </article>
    </Link>
  )
}
