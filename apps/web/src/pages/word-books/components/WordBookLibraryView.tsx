import { useEffect, useRef, useState } from 'react'
import { Bookmark, MoreHorizontal, Pencil, Plus, Sparkles, Trash2 } from 'lucide-react'
import type { WordBook } from '@/types'

interface WordBookLibraryViewProps {
  wordBooks: WordBook[]
  isLoadingWordBooks: boolean
  onOpenWordBook: (wordBookId: string) => void
  onOpenCreateWordBookModal: () => void
  onUpdateDefaultWordBook: (wordBookId: string) => void
  onOpenEditWordBookModal: (wordBookId: string) => void
  onOpenDeleteWordBookModal: (wordBookId: string) => void
}

const WORD_BOOK_COLORS = ['#1A1815', '#DA7756', '#6B6557', '#B08B57', '#4E6E5D', '#8A5B4A']

/**
 * 单词本首页视图：展示单词本卡片与快捷操作入口。
 */
export default function WordBookLibraryView({
  wordBooks,
  isLoadingWordBooks,
  onOpenWordBook,
  onOpenCreateWordBookModal,
  onUpdateDefaultWordBook,
  onOpenEditWordBookModal,
  onOpenDeleteWordBookModal,
}: WordBookLibraryViewProps) {
  const [activeMenuWordBookId, setActiveMenuWordBookId] = useState<string | null>(null)
  const menuRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!activeMenuWordBookId) return

    const handleClickOutside = (event: MouseEvent) => {
      if (!menuRef.current) return
      if (menuRef.current.contains(event.target as Node)) return
      setActiveMenuWordBookId(null)
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [activeMenuWordBookId])

  return (
    <div className="min-h-screen bg-cream p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-end mb-12">
          <div>
            <span className="text-stone font-serif italic text-lg opacity-60 block mb-2">知识库</span>
            <h1 className="text-4xl md:text-5xl font-bold text-charcoal font-serif">我的单词本</h1>
          </div>
          <button
            onClick={onOpenCreateWordBookModal}
            className="h-12 w-12 rounded-full bg-charcoal text-white flex items-center justify-center hover:scale-110 transition-transform shadow-xl shadow-charcoal/20 cursor-pointer"
            aria-label="添加单词本"
            title="添加单词本"
          >
            <Plus size={24} />
          </button>
        </div>

        {isLoadingWordBooks && wordBooks.length === 0 ? (
          <div className="text-sm text-stone bg-sand rounded-lg px-4 py-3">单词本加载中...</div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {wordBooks.map((wordBook, index) => (
              <div
                key={wordBook.id}
                onClick={() => onOpenWordBook(wordBook.id)}
                className="relative overflow-hidden rounded-3xl border border-charcoal/10 bg-sand/95 p-6 shadow-sm hover:-translate-y-1.5 hover:shadow-xl transition-all duration-300 cursor-pointer"
              >
                <div
                  className="pointer-events-none absolute -right-10 -top-8 h-36 w-36 rounded-full blur-3xl opacity-30"
                  style={{ backgroundColor: WORD_BOOK_COLORS[index % WORD_BOOK_COLORS.length] }}
                />

                <div className="relative z-10 flex min-h-[240px] flex-col justify-between gap-6">
                  <div className="flex items-start justify-between gap-3">
                    <span className="inline-flex h-8 items-center gap-1 rounded-full bg-white/75 px-3 text-xs font-semibold text-charcoal/80">
                      {wordBook.totalCount} 词
                    </span>

                    <div className="relative" ref={activeMenuWordBookId === wordBook.id ? menuRef : null}>
                      <button
                        onClick={(event) => {
                          event.stopPropagation()
                          setActiveMenuWordBookId(prev => (prev === wordBook.id ? null : wordBook.id))
                        }}
                        className="h-9 w-9 rounded-full bg-white/70 text-charcoal hover:bg-white transition-colors flex items-center justify-center cursor-pointer"
                        title="打开操作菜单"
                      >
                        <MoreHorizontal size={18} />
                      </button>

                      {activeMenuWordBookId === wordBook.id && (
                        <div
                          className="absolute right-0 top-11 z-20 w-36 rounded-xl border border-charcoal/10 bg-white p-1 shadow-lg"
                          onClick={(event) => event.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              if (wordBook.isDefault) {
                                setActiveMenuWordBookId(null)
                                return
                              }
                              onUpdateDefaultWordBook(wordBook.id)
                              setActiveMenuWordBookId(null)
                            }}
                            className="flex h-9 w-full items-center gap-2 rounded-lg px-3 text-sm text-charcoal hover:bg-sand disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                            disabled={wordBook.isDefault}
                          >
                            <Bookmark size={15} />
                            {wordBook.isDefault ? '已是默认' : '设为默认'}
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              onOpenEditWordBookModal(wordBook.id)
                              setActiveMenuWordBookId(null)
                            }}
                            className="flex h-9 w-full items-center gap-2 rounded-lg px-3 text-sm text-charcoal hover:bg-sand cursor-pointer"
                          >
                            <Pencil size={15} />
                            编辑
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              onOpenDeleteWordBookModal(wordBook.id)
                              setActiveMenuWordBookId(null)
                            }}
                            className="flex h-9 w-full items-center gap-2 rounded-lg px-3 text-sm text-red-700 hover:bg-red-50 cursor-pointer"
                            title={wordBook.isDefault ? '默认单词本不可删除' : '删除单词本'}
                          >
                            <Trash2 size={15} />
                            删除
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <h3
                      className="text-2xl font-bold text-charcoal font-serif"
                      style={{
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                      }}
                    >
                      {wordBook.name}
                    </h3>
                    <p
                      className="text-stone text-sm leading-relaxed opacity-90"
                      style={{
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                      }}
                    >
                      {wordBook.description || '暂无描述'}
                    </p>
                  </div>

                  <div className="flex justify-end">
                    {wordBook.isDefault && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-charcoal px-2.5 py-1 text-[11px] font-medium text-white">
                        <Sparkles size={12} />
                        Default
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
