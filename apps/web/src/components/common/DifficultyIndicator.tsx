import { cn } from '@/lib/utils'
import { difficultyColors } from '@/data/mockData'

interface DifficultyIndicatorProps {
  /** 难度等级标识，如 'beginner' | 'intermediate' | 'advanced' */
  difficulty: string
  /** 难度显示文本，如 '初级' | '中级' | '高级' */
  difficultyLabel: string
  /** 可选的额外样式类名 */
  className?: string
}

/**
 * 难度指示器组件
 * 显示彩色圆点 + 难度标签，用于文章卡片和详情页
 */
export default function DifficultyIndicator({ difficulty, difficultyLabel, className }: DifficultyIndicatorProps) {
  const dotColor = difficultyColors[difficulty] || 'bg-gray-400'

  return (
    <span className={cn('text-sm font-medium flex items-center gap-1.5', className)}>
      <span className={`w-2 h-2 rounded-full ${dotColor}`} />
      {difficultyLabel}
    </span>
  )
}
