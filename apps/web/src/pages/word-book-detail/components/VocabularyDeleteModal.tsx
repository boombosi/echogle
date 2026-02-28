import { Trash2 } from "lucide-react"
import type { UserVocabulary } from "@/types"

interface VocabularyDeleteModalProps {
  deletingVocabularyEntry: UserVocabulary | null
  isDeletingVocabularyEntry: boolean
  onClose: () => void
  onDeleteVocabularyEntry: () => void
}

/**
 * 删除词汇确认弹窗：强调删除不可恢复，避免误触导致数据丢失。
 */
export default function VocabularyDeleteModal({
  deletingVocabularyEntry,
  isDeletingVocabularyEntry,
  onClose,
  onDeleteVocabularyEntry,
}: VocabularyDeleteModalProps) {
  if (!deletingVocabularyEntry) return null

  const vocabularyText = deletingVocabularyEntry.text.trim() || "未命名词条"
  const vocabularyTypeLabel =
    deletingVocabularyEntry.itemType === "phrase" ? "短语" : "单词"

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/40 backdrop-blur-sm p-4 animate-in fade-in duration-200"
      onClick={() => {
        if (isDeletingVocabularyEntry) return
        onClose()
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-vocabulary-title"
      aria-describedby="delete-vocabulary-description"
    >
      <div
        className="w-full max-w-sm rounded-3xl border border-charcoal/8 bg-cream shadow-2xl shadow-black/10 animate-in zoom-in-95 slide-in-from-bottom-3 duration-200"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="p-6">
          {/* 图标 */}
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-red-50 text-red-600">
            <Trash2 className="h-4 w-4" />
          </div>

          {/* 标题与描述 */}
          <h2
            id="delete-vocabulary-title"
            className="mt-4 text-xl font-serif font-bold text-charcoal"
          >
            删除这个{vocabularyTypeLabel}？
          </h2>
          <p
            id="delete-vocabulary-description"
            className="mt-1.5 text-sm leading-relaxed text-stone"
          >
            删除后将从当前单词本移除且无法恢复。
          </p>

          {/* 词条预览 */}
          <div className="mt-4 rounded-2xl border border-charcoal/8 bg-sand px-4 py-3">
            <p className="text-[11px] uppercase tracking-widest text-stone/70">
              {vocabularyTypeLabel}
            </p>
            <p className="mt-0.5 text-base font-semibold text-charcoal break-all">
              {vocabularyText}
            </p>
          </div>

          {/* 操作按钮 */}
          <div className="mt-5 flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isDeletingVocabularyEntry}
              className="flex-1 h-10 rounded-full border border-charcoal/12 bg-white text-sm font-medium text-charcoal transition-colors hover:bg-sand disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
            >
              取消
            </button>
            <button
              type="button"
              onClick={onDeleteVocabularyEntry}
              disabled={isDeletingVocabularyEntry}
              className="flex-1 h-10 rounded-full bg-charcoal text-sm font-medium text-cream transition-all hover:bg-charcoal/85 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
            >
              {isDeletingVocabularyEntry ? "删除中…" : "确认删除"}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}