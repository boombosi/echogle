import type { WordBook } from '@/types'

interface WordBookDeleteModalProps {
  deletingWordBook: WordBook | null
  onClose: () => void
  onDeleteWordBook: () => void
}

/**
 * 删除单词本确认弹窗。
 */
export default function WordBookDeleteModal({
  deletingWordBook,
  onClose,
  onDeleteWordBook,
}: WordBookDeleteModalProps) {
  if (!deletingWordBook) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/35 backdrop-blur-sm p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-word-book-title"
    >
      <div
        className="relative w-full max-w-md rounded-3xl border border-charcoal/10 bg-white shadow-2xl shadow-charcoal/20 p-6 md:p-7"
        onClick={(event) => event.stopPropagation()}
      >
        <h2 id="delete-word-book-title" className="text-xl font-semibold text-charcoal">
          确认删除单词本？
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-stone">
          删除后将无法恢复：<span className="font-medium text-charcoal">{deletingWordBook.name}</span>
        </p>

        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="h-10 rounded-full border border-charcoal/20 px-4 text-sm font-medium text-charcoal hover:bg-charcoal/5 transition-colors cursor-pointer"
          >
            取消
          </button>
          <button
            type="button"
            onClick={onDeleteWordBook}
            className="h-10 rounded-full bg-red-600 px-5 text-sm font-medium text-white hover:bg-red-700 transition-colors cursor-pointer"
          >
            删除
          </button>
        </div>
      </div>
    </div>
  )
}
