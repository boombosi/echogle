import { Badge } from '@/components/ui/badge'
import { difficultyColors } from '@/data/mockData'
import type { ArticleDetail } from '@/api/article'
import { ExternalLink } from 'lucide-react'

interface ArticleHeaderProps {
  article: ArticleDetail
  categoryName: string
  difficultyName: string
}

/**
 * 文章详情头部：分类、难度、标题与摘要信息。
 */
export default function ArticleHeader({
  article,
  categoryName,
  difficultyName,
}: ArticleHeaderProps) {
  const dotColor = difficultyColors[article.difficultyCode] || 'bg-gray-400'
  const readTimeText = article.readTimeMinutes > 0 ? `${Math.round(article.readTimeMinutes)} 分钟阅读` : '阅读时长未知'

  return (
    <header className="mb-10">
      <div className="flex items-center gap-3 mb-4 flex-wrap">
        <Badge variant="subtle" className="rounded-md uppercase tracking-wider text-xs font-semibold px-2.5 py-1">
          {categoryName}
        </Badge>
        <span className="text-sm font-medium flex items-center gap-1.5">
          <span className={`w-2 h-2 rounded-full ${dotColor}`} />
          {difficultyName}
        </span>
        {readTimeText !== '阅读时长未知' && (
          <span className="text-xs text-stone">{readTimeText}</span>
        )}
      </div>
      <h1 className="text-3xl md:text-4xl font-serif font-bold leading-tight mb-3">
        {article.title}
      </h1>
      <p className="text-stone leading-relaxed">{article.description}</p>
      {(article.author || article.sourceUrl) && (
        <div className="mt-4 flex items-center gap-2 flex-wrap">
          {article.author && (
            <span className="font-medium text-charcoal text-base">By {article.author}</span>
          )}
          {article.author && article.sourceUrl && (
            <span className="text-stone select-none">·</span>
          )}
          {article.sourceUrl && (
            <a
              href={article.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-sm text-stone hover:text-charcoal hover:underline underline-offset-2 transition-colors"
            >
              原文链接
              <ExternalLink className="w-3 h-3 opacity-70" />
            </a>
          )}
        </div>
      )}
    </header>
  )
}
