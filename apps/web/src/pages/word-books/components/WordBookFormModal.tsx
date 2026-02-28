import { X } from 'lucide-react'

export interface WordBookDraft {
  name: string
  description?: string
}

interface WordBookFormModalProps {
  isOpen: boolean
  mode: 'create' | 'edit'
  wordBookDraft: WordBookDraft
  onWordBookDraftChange: (nextWordBookDraft: WordBookDraft) => void
  onClose: () => void
  onSubmit: () => void
}

/**
 * 单词本表单弹窗：统一承载创建与编辑场景。
 */
export default function WordBookFormModal({
  isOpen,
  mode,
  wordBookDraft,
  onWordBookDraftChange,
  onClose,
  onSubmit,
}: WordBookFormModalProps) {
  if (!isOpen) return null

  const isCreateMode = mode === 'create'
  const dialogTitleId = isCreateMode ? 'create-word-book-title' : 'edit-word-book-title'
  const title = isCreateMode ? '添加单词本' : '编辑单词本'
  const submitText = isCreateMode ? '创建单词本' : '保存修改'
  const closeLabel = isCreateMode ? '关闭添加单词本弹窗' : '关闭编辑单词本弹窗'

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/35 backdrop-blur-sm p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby={dialogTitleId}
    >
      <div
        className="relative w-full max-w-xl rounded-3xl border border-charcoal/10 bg-sand/95 shadow-2xl shadow-charcoal/20"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="relative z-10 space-y-6 p-6 md:p-8">
          <div className="flex items-start justify-between gap-4">
            <h2
              id={dialogTitleId}
              className="text-2xl md:text-3xl font-serif font-bold text-charcoal"
            >
              {title}
            </h2>

            <button
              type="button"
              onClick={onClose}
              className="h-10 w-10 rounded-full text-stone hover:bg-charcoal/5 hover:text-charcoal transition-colors flex items-center justify-center cursor-pointer"
              aria-label={closeLabel}
            >
              <X size={20} />
            </button>
          </div>

          <div className="space-y-4">
            <label className="block space-y-2">
              <span className="text-sm font-medium text-charcoal">单词本名称</span>
              <input
                type="text"
                placeholder="例如：商务英语、影视表达"
                value={wordBookDraft.name}
                onChange={(event) =>
                  onWordBookDraftChange({
                    ...wordBookDraft,
                    name: event.target.value,
                  })
                }
                className="w-full rounded-2xl border border-charcoal/10 bg-white/70 px-4 py-3 text-charcoal placeholder:text-stone/60 outline-none focus:border-charcoal/30 focus:ring-2 focus:ring-charcoal/10 transition-all"
              />
            </label>

            <label className="block space-y-2">
              <span className="text-sm font-medium text-charcoal">简介（可选）</span>
              <textarea
                placeholder="一句话说明这个单词本的使用场景"
                value={wordBookDraft.description}
                onChange={(event) =>
                  onWordBookDraftChange({
                    ...wordBookDraft,
                    description: event.target.value,
                  })
                }
                rows={3}
                className="w-full resize-none rounded-2xl border border-charcoal/10 bg-white/70 px-4 py-3 text-charcoal placeholder:text-stone/60 outline-none focus:border-charcoal/30 focus:ring-2 focus:ring-charcoal/10 transition-all"
              />
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            {!isCreateMode && (
              <button
                type="button"
                onClick={onClose}
                className="h-11 rounded-full border border-charcoal/20 px-6 text-sm font-medium text-charcoal hover:bg-charcoal/5 transition-colors cursor-pointer"
              >
                取消
              </button>
            )}
            <button
              type="button"
              onClick={onSubmit}
              className="h-11 rounded-full bg-charcoal px-6 text-sm font-medium text-white shadow-lg shadow-charcoal/20 transition-transform hover:-translate-y-0.5 hover:opacity-95 cursor-pointer"
            >
              {submitText}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
