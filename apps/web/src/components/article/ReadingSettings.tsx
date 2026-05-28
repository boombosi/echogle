import { useState, useRef, useEffect } from 'react'
import { Settings } from 'lucide-react'
import type { QuizLayout } from '@/types'

interface ReadingSettingsProps {
  currentLayout: QuizLayout
  onLayoutChange: (layout: QuizLayout) => void
  hasQuiz: boolean
}

export default function ReadingSettings({
  currentLayout,
  onLayoutChange,
  hasQuiz,
}: ReadingSettingsProps) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    if (open) {
      document.addEventListener('mousedown', handleClickOutside)
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [open])

  if (!hasQuiz) return null

  const handleSelect = (layout: QuizLayout) => {
    onLayoutChange(layout)
    setOpen(false)
  }

  return (
    <div ref={containerRef} className="relative inline-block">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-stone hover:text-charcoal hover:bg-charcoal/5 transition-colors"
        aria-label="阅读设置"
        aria-expanded={open}
        aria-haspopup="true"
      >
        <Settings className="w-3.5 h-3.5" />
        阅读设置
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-1 w-44 bg-white rounded-xl border border-charcoal/10 shadow-lg z-30 py-1">
          <p className="px-3 py-1.5 text-[11px] text-stone uppercase tracking-wider">测验位置</p>
          <button
            type="button"
            onClick={() => handleSelect('bottom')}
            className={`w-full text-left px-3 py-2 text-sm transition-colors hover:bg-charcoal/5 flex items-center justify-between ${currentLayout === 'bottom' ? 'text-accent font-medium' : 'text-charcoal'}`}
          >
            文章末尾
            {currentLayout === 'bottom' && <span className="text-accent text-xs">✓</span>}
          </button>
          <button
            type="button"
            onClick={() => handleSelect('side')}
            className={`w-full text-left px-3 py-2 text-sm transition-colors hover:bg-charcoal/5 flex items-center justify-between ${currentLayout === 'side' ? 'text-accent font-medium' : 'text-charcoal'}`}
          >
            右侧分栏
            {currentLayout === 'side' && <span className="text-accent text-xs">✓</span>}
          </button>
        </div>
      )}
    </div>
  )
}
