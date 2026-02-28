import { ChevronRight } from 'lucide-react'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import type { ReactNode } from 'react'

interface TranslationToggleProps {
  /** 翻译是否展开 */
  isOpen: boolean
  /** 切换翻译显示 */
  onToggle: () => void
  /** 中文翻译内容 */
  translation: string
  /** 翻译下方扩展区域（例如语法讲解） */
  extraContent?: ReactNode
}

/**
 * 通用翻译折叠组件
 * 统一封装段落翻译展开/收起交互，并支持插入扩展内容。
 */
export default function TranslationToggle({ isOpen, onToggle, translation, extraContent }: TranslationToggleProps) {
  return (
    <Collapsible open={isOpen} onOpenChange={onToggle}>
      <CollapsibleTrigger asChild>
        <button className="mt-4 text-sm text-stone hover:text-charcoal transition-colors flex items-center gap-1.5">
          <ChevronRight className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-90' : ''}`} />
          {isOpen ? '隐藏翻译' : '查看翻译'}
        </button>
      </CollapsibleTrigger>

      <CollapsibleContent>
        <div className="border-l-2 border-charcoal/10 pl-4 mt-3 space-y-3">
          <p className="text-charcoal/90 text-[15px] md:text-base leading-relaxed">
            {translation}
          </p>
          {extraContent}
        </div>
      </CollapsibleContent>
    </Collapsible>
  )
}
