import { Loader2, Search } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import type { LexicalItem, WordBook } from '@/types'
import FloatingTranslationCard from '../article-detail/components/FloatingTranslationCard'

type ToolbarState = 'idle' | 'loading' | 'result'

type SelectionData = {
  text: string
  rect: DOMRect
}

type PopupPosition = {
  top: number
  left: number
}

const READONLY_WORD_BOOKS: WordBook[] = [{
  id: 'test-readonly-default-book',
  name: '默认单词本（只读）',
  description: '测试页占位单词本',
  isDefault: true,
  totalCount: 0,
}]

const READONLY_DEFAULT_WORD_BOOK_ID = READONLY_WORD_BOOKS[0].id

/**
 * 模拟翻译 API。
 */
const mockTranslate = async (text: string): Promise<string> => {
  const normalizedText = text.trim()
  if (!normalizedText) {
    return '没有需要翻译的内容'
  }
  await new Promise((resolve) => setTimeout(resolve, 350))
  return `“${normalizedText}” 的翻译结果：A translation result for the selected text.`
}

/**
 * 获取指定容器内的选区数据。
 */
const getSelectionDetails = (container: HTMLDivElement | null): SelectionData | null => {
  const selection = window.getSelection()
  if (!container || !selection || selection.rangeCount === 0) {
    return null
  }

  const range = selection.getRangeAt(0)
  const commonAncestorNode = range.commonAncestorContainer
  if (!container.contains(commonAncestorNode)) {
    return null
  }

  const text = selection.toString().trim()
  if (!text) {
    return null
  }

  const rect = range.getBoundingClientRect()
  if (rect.width <= 0 && rect.height <= 0) {
    return null
  }

  return { text, rect }
}

/**
 * 仅保留方案二：悬浮工具栏 + 浮层释义卡。
 */
export default function TestTranslateUIPage() {
  const containerRef = useRef<HTMLDivElement>(null)
  const toolbarRef = useRef<HTMLDivElement>(null)
  const cardHostRef = useRef<HTMLDivElement>(null)
  const translateRequestIdRef = useRef(0)

  const [selection, setSelection] = useState<SelectionData | null>(null)
  const [toolbarState, setToolbarState] = useState<ToolbarState>('idle')
  const [activeAnnotation, setActiveAnnotation] = useState<LexicalItem | null>(null)
  const [cardPosition, setCardPosition] = useState<PopupPosition | null>(null)

  const clearAll = () => {
    setSelection(null)
    setToolbarState('idle')
    setActiveAnnotation(null)
    setCardPosition(null)
  }

  useEffect(() => {
    const handleMouseUp = () => {
      const details = getSelectionDetails(containerRef.current)
      if (!details) return

      setSelection(details)
      setToolbarState('idle')
      setActiveAnnotation(null)
      setCardPosition(null)
    }

    document.addEventListener('mouseup', handleMouseUp)
    return () => {
      document.removeEventListener('mouseup', handleMouseUp)
    }
  }, [])

  useEffect(() => {
    const handleMouseDown = (event: MouseEvent) => {
      const target = event.target as Node
      if (toolbarRef.current?.contains(target)) return
      if (cardHostRef.current?.contains(target)) return
      clearAll()
    }

    document.addEventListener('mousedown', handleMouseDown)
    return () => {
      document.removeEventListener('mousedown', handleMouseDown)
    }
  }, [])

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        clearAll()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [])

  useEffect(() => {
    return () => {
      translateRequestIdRef.current += 1
    }
  }, [])

  const handleTranslateClick = async () => {
    if (!selection) return

    const requestId = translateRequestIdRef.current + 1
    translateRequestIdRef.current = requestId
    setToolbarState('loading')

    const sourceText = selection.text.trim()
    const result = await mockTranslate(sourceText)
    if (requestId !== translateRequestIdRef.current) {
      return
    }

    const isPhrase = sourceText.includes(' ')
    const itemType: LexicalItem['itemType'] = isPhrase ? 'phrase' : 'word'
    const pos = isPhrase ? '' : 'n.'

    setActiveAnnotation({
      id: `test-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      itemType,
      term: sourceText,
      pos,
      trs: result,
      dictionary: {
        senses: [{ pos, trs: result }],
      },
    })

    setCardPosition({
      top: window.scrollY + selection.rect.bottom + 8,
      left: window.scrollX + selection.rect.left + selection.rect.width / 2,
    })
    setToolbarState('result')
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-stone-50 via-stone-50 to-white p-6 md:p-10">
      <div className="mx-auto w-full max-w-4xl rounded-2xl border border-charcoal/10 bg-white p-6 shadow-[0_14px_40px_rgba(0,0,0,0.08)] md:p-8">
        <header className="mb-6 border-b border-charcoal/10 pb-4">
          <h1 className="text-2xl font-bold text-charcoal md:text-3xl">划词翻译测试页（方案2）</h1>
          <p className="mt-2 text-sm leading-relaxed text-stone md:text-base">
            选中文本后会出现悬浮工具栏，点击“翻译”后以
            <span className="px-1 font-medium text-charcoal">FloatingTranslationCard</span>
            形式展示结果。
          </p>
        </header>

        <section ref={containerRef} className="space-y-4 text-charcoal">
          <h2 className="text-lg font-semibold">可选区文本</h2>
          <p className="leading-8 text-stone">
            This is a prototype area for testing text selection translation interactions. You can select any word or phrase,
            then click the translate button from the floating toolbar to preview card-level rendering behavior.
          </p>
          <p className="leading-8 text-stone">
            这个区域用于验证工具栏触发、异步翻译状态、卡片展示和关闭行为。请多次切换选区，确认旧结果会被新结果覆盖且不会出现异步串结果。
          </p>
        </section>

        {selection && (
          <div
            ref={toolbarRef}
            className="absolute z-40 flex items-center gap-2 rounded-xl border border-charcoal/15 bg-white/95 p-1.5 shadow-[0_10px_28px_rgba(0,0,0,0.12)] backdrop-blur-sm"
            style={{
              top: window.scrollY + selection.rect.bottom + 8,
              left: window.scrollX + selection.rect.left + selection.rect.width / 2,
              transform: 'translateX(-50%)',
            }}
          >
            <Button
              type="button"
              size="sm"
              className="h-9 rounded-lg bg-charcoal px-3 text-white hover:bg-charcoal/90"
              onClick={() => { void handleTranslateClick() }}
              disabled={toolbarState === 'loading'}
            >
              <Search className="mr-1 h-4 w-4" />
              翻译
            </Button>
            {toolbarState === 'loading' && (
              <span className="inline-flex items-center gap-1.5 px-2 text-xs text-stone">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                正在翻译...
              </span>
            )}
            {toolbarState === 'result' && (
              <span className="px-2 text-xs text-stone">已生成卡片</span>
            )}
          </div>
        )}
      </div>

      <div ref={cardHostRef}>
        {activeAnnotation && cardPosition && (
          <FloatingTranslationCard
            annotation={activeAnnotation}
            onClose={() => {
              setActiveAnnotation(null)
              setCardPosition(null)
              setToolbarState('idle')
            }}
            position={cardPosition}
            isDictionaryLoading={toolbarState === 'loading'}
            wordBooks={READONLY_WORD_BOOKS}
            defaultWordBookId={READONLY_DEFAULT_WORD_BOOK_ID}
            isWordBookReadonly
          />
        )}
      </div>
    </div>
  )
}
