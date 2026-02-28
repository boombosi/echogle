import { ArrowRight } from 'lucide-react'
import DifficultyIndicator from '@/components/common/DifficultyIndicator'

interface ArticleCardFooterProps {
  /** 难度编码 */
  difficultyCode: string
  /** 难度显示文本 */
  difficultyLabel: string
}

/**
 * 文章卡片底部组件
 * 包含分割线、难度指示器和进入箭头，用于 ArticleCard
 */
export default function ArticleCardFooter({ difficultyCode, difficultyLabel }: ArticleCardFooterProps) {
  return (
    <div className="flex items-center justify-between mt-auto pt-5 border-t border-charcoal/10">
      <DifficultyIndicator difficulty={difficultyCode} difficultyLabel={difficultyLabel} />
      <div className="w-8 h-8 rounded-full bg-charcoal/5 flex items-center justify-center group-hover:bg-charcoal group-hover:text-white transition-colors">
        <ArrowRight className="w-4 h-4 transform group-hover:translate-x-0.5 transition-transform" />
      </div>
    </div>
  )
}
