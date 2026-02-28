import { CheckCircle2, Circle, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface WordActionButtonsProps {
  vocabularyEntryId: string
  isMastered: boolean
  onToggleVocabularyEntryMasterType: (
    vocabularyEntryId: string,
    nextMasterType: 'mastered' | 'unmastered'
  ) => void
  onRequestDeleteVocabularyEntry: (vocabularyEntryId: string) => void
  className?: string
}

/**
 * 词汇操作按钮：切换掌握状态与删除。
 */
export default function WordActionButtons({
  vocabularyEntryId,
  isMastered,
  onToggleVocabularyEntryMasterType,
  onRequestDeleteVocabularyEntry,
  className,
}: WordActionButtonsProps) {
  const nextMasterType = isMastered ? 'unmastered' : 'mastered'

  return (
    <div
      className={cn(
        'flex items-center gap-2 md:opacity-0 md:group-hover:opacity-100 transition-opacity pt-2 md:pt-0 border-t md:border-t-0 border-charcoal/5',
        className
      )}
    >
      <Button
        variant="ghost"
        size="sm"
        onClick={(event) => {
          event.stopPropagation()
          onToggleVocabularyEntryMasterType(vocabularyEntryId, nextMasterType)
        }}
        className={`flex-1 md:flex-none md:rounded-full md:p-2 ${
          isMastered
            ? 'text-yellow-700 bg-yellow-50 hover:bg-yellow-100'
            : 'text-green-700 bg-green-50 hover:bg-green-100'
        }`}
        title={isMastered ? '标记为未掌握' : '标记为已掌握'}
      >
        {isMastered ? <Circle className="w-5 h-5" /> : <CheckCircle2 className="w-5 h-5" />}
        <span className="md:hidden text-sm font-medium">{isMastered ? '取消掌握' : '掌握'}</span>
      </Button>

      <Button
        variant="ghost"
        size="sm"
        onClick={(event) => {
          event.stopPropagation()
          onRequestDeleteVocabularyEntry(vocabularyEntryId)
        }}
        className="flex-1 md:flex-none md:rounded-full md:p-2 text-red-700 bg-red-50 hover:bg-red-100"
        title="删除"
      >
        <Trash2 className="w-5 h-5" />
        <span className="md:hidden text-sm font-medium">删除</span>
      </Button>
    </div>
  )
}
