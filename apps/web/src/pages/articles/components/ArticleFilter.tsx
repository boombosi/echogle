import { Bookmark } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { ArticleCategory, ArticleDifficulty } from '@/types'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

interface ArticleFilterProps {
  categories: ArticleCategory[]
  difficulties: ArticleDifficulty[]
  selectedCategory: string
  selectedDifficulty: string
  showFavoriteOnly: boolean
  onCategoryChange: (value: string) => void
  onDifficultyChange: (value: string) => void
  onToggleFavorite: (value: boolean) => void
}

/**
 * 文章筛选栏：分类、难度和收藏切换。
 */
export default function ArticleFilter({
  categories,
  difficulties,
  selectedCategory,
  selectedDifficulty,
  showFavoriteOnly,
  onCategoryChange,
  onDifficultyChange,
  onToggleFavorite,
}: ArticleFilterProps) {
  return (
    <div className="flex items-center gap-3 overflow-x-auto pb-2 md:pb-0 -mx-4 px-4 md:mx-0 md:px-0 scrollbar-hide">
      <Select value={selectedCategory} onValueChange={onCategoryChange}>
        <SelectTrigger className="bg-sand border-transparent h-10 min-w-[110px] shrink-0 text-sm font-medium rounded-xl">
          <SelectValue />
        </SelectTrigger>
        <SelectContent
          position="popper"
          side="bottom"
          sideOffset={6}
          avoidCollisions={false}
        >
          {categories.map(category => (
            <SelectItem key={category.code} value={category.code}>
              {category.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={selectedDifficulty} onValueChange={onDifficultyChange}>
        <SelectTrigger className="bg-sand border-transparent h-10 min-w-[110px] shrink-0 text-sm font-medium rounded-xl">
          <SelectValue />
        </SelectTrigger>
        <SelectContent
          position="popper"
          side="bottom"
          sideOffset={6}
          avoidCollisions={false}
        >
          {difficulties.map(difficulty => (
            <SelectItem key={difficulty.code} value={difficulty.code}>
              {difficulty.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Button
        variant="ghost"
        size="icon"
        onClick={() => onToggleFavorite(!showFavoriteOnly)}
        className={`shrink-0 rounded-xl transition-all h-10 w-10 ${
          showFavoriteOnly
            ? 'bg-accent text-white hover:bg-accent/90'
            : 'bg-sand text-stone hover:bg-sand/80'
        }`}
        title={showFavoriteOnly ? '显示全部' : '只看收藏'}
      >
        <Bookmark size={18} fill={showFavoriteOnly ? 'currentColor' : 'none'} />
      </Button>
    </div>
  )
}
