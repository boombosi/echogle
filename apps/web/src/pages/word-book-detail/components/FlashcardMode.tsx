import { useEffect, useMemo, useRef, useState } from 'react'
import type { PointerEvent } from 'react'
import { ArrowRightLeft, ChevronLeft, ChevronRight, NotebookPen, X } from 'lucide-react'
import type { UserVocabulary } from '@/types'
import PhoneticsDisplay from '@/components/common/PhoneticsDisplay'

interface FlashcardModeProps {
  vocabularyEntries: UserVocabulary[]
  wordBookName: string
  sourceMasterType: 'unmastered' | 'mastered'
  initialIndex?: number
  onClose: () => void
  onUpdateMasterType: (
    vocabularyEntryId: string,
    nextMasterType: 'mastered' | 'unmastered'
  ) => void
  onUpdateVocabularyEntryNote: (vocabularyEntryId: string, note: string) => Promise<string | null>
}

const SWIPE_THRESHOLD = 50
const NOTE_MAX_LENGTH = 1000

/**
 * 沉浸式刷词模式。
 */
export default function FlashcardMode({
  vocabularyEntries,
  wordBookName,
  sourceMasterType,
  initialIndex = 0,
  onClose,
  onUpdateMasterType,
  onUpdateVocabularyEntryNote,
}: FlashcardModeProps) {
  const [sessionVocabularyEntries, setSessionVocabularyEntries] = useState<UserVocabulary[]>(vocabularyEntries)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isExpanded, setIsExpanded] = useState(false)
  const [isNoteEditorOpen, setIsNoteEditorOpen] = useState(false)
  const [noteDraft, setNoteDraft] = useState('')
  const pointerStartXRef = useRef<number | null>(null)
  const pointerEndXRef = useRef<number | null>(null)
  const pointerStartYRef = useRef<number | null>(null)
  const pointerEndYRef = useRef<number | null>(null)
  const hasSwipedRef = useRef(false)

  useEffect(() => {
    // 切换词汇源或起始词汇时重置会话状态。
    setSessionVocabularyEntries(vocabularyEntries)
    const boundedStartIndex =
      vocabularyEntries.length === 0
        ? 0
        : Math.min(Math.max(initialIndex, 0), vocabularyEntries.length - 1)
    setCurrentIndex(boundedStartIndex)
    setIsExpanded(false)
    setIsNoteEditorOpen(false)
    setNoteDraft('')
  }, [initialIndex, vocabularyEntries])

  const total = sessionVocabularyEntries.length
  const currentVocabularyEntry = sessionVocabularyEntries[currentIndex]

  useEffect(() => {
    if (!currentVocabularyEntry) return
    setIsNoteEditorOpen(false)
    setNoteDraft(currentVocabularyEntry.note ?? '')
  }, [currentVocabularyEntry?.id])

  const sourceMasterTypeLabel = useMemo(
    () => (sourceMasterType === 'unmastered' ? '学习中' : '已掌握'),
    [sourceMasterType]
  )

  const progress = useMemo(() => {
    if (total === 0) return 0
    return ((currentIndex + 1) / total) * 100
  }, [currentIndex, total])

  const goToPrev = () => {
    if (total <= 1) return
    setCurrentIndex(index => Math.max(0, index - 1))
    setIsExpanded(false)
  }

  const goToNext = () => {
    if (total <= 1) return
    setCurrentIndex(index => Math.min(total - 1, index + 1))
    setIsExpanded(false)
  }

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    pointerStartXRef.current = event.clientX
    pointerEndXRef.current = event.clientX
    pointerStartYRef.current = event.clientY
    pointerEndYRef.current = event.clientY
    hasSwipedRef.current = false
  }

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (pointerStartXRef.current === null) return
    pointerEndXRef.current = event.clientX
    pointerEndYRef.current = event.clientY
  }

  const handlePointerUp = () => {
    if (
      pointerStartXRef.current === null
      || pointerEndXRef.current === null
      || pointerStartYRef.current === null
      || pointerEndYRef.current === null
    ) {
      return
    }

    const deltaX = pointerEndXRef.current - pointerStartXRef.current
    const deltaY = pointerEndYRef.current - pointerStartYRef.current
    if (Math.abs(deltaX) >= SWIPE_THRESHOLD && Math.abs(deltaX) > Math.abs(deltaY)) {
      hasSwipedRef.current = true
      if (deltaX > 0) {
        goToPrev()
      } else {
        goToNext()
      }
    }

    pointerStartXRef.current = null
    pointerEndXRef.current = null
    pointerStartYRef.current = null
    pointerEndYRef.current = null
  }

  const handleToggleDetail = () => {
    if (hasSwipedRef.current) {
      hasSwipedRef.current = false
      return
    }
    if (!isExpanded) {
      setIsExpanded(true)
    }
  }

  const handleToggleMasterType = () => {
    if (!currentVocabularyEntry) return
    const nextMasterType = currentVocabularyEntry.isMastered ? 'unmastered' : 'mastered'
    onUpdateMasterType(currentVocabularyEntry.id, nextMasterType)

    // 会话内同步状态，保证按钮文案和状态即时更新。
    setSessionVocabularyEntries(prev =>
      prev.map(vocabularyEntry =>
        vocabularyEntry.id === currentVocabularyEntry.id
          ? { ...vocabularyEntry, isMastered: nextMasterType === 'mastered' }
          : vocabularyEntry
      )
    )
  }

  const handleSaveNote = async () => {
    if (!currentVocabularyEntry) return
    try {
      const savedNote = await onUpdateVocabularyEntryNote(currentVocabularyEntry.id, noteDraft)
      setSessionVocabularyEntries(prev =>
        prev.map(vocabularyEntry =>
          vocabularyEntry.id === currentVocabularyEntry.id
            ? { ...vocabularyEntry, note: savedNote ?? undefined }
            : vocabularyEntry
        )
      )
      setIsNoteEditorOpen(false)
    } catch (error) {
      console.error('保存词汇笔记失败:', error)
    }
  }

  const handleCloseNoteEditor = () => {
    setIsNoteEditorOpen(false)
    setNoteDraft(currentVocabularyEntry.note ?? '')
  }

  const handleOpenNoteEditor = () => {
    if (!currentVocabularyEntry) return
    setNoteDraft(currentVocabularyEntry.note ?? '')
    setIsNoteEditorOpen(true)
  }

  if (total === 0) {
    return (
      <div className="fixed inset-0 z-50 bg-[#F5F3EE] flex items-center justify-center p-6">
        <div className="bg-white rounded-2xl border border-[#1A1815]/10 p-8 max-w-md w-full text-center">
          <h2 className="text-2xl font-serif font-bold text-[#1A1815] mb-2">词库为空</h2>
          <p className="text-[#6B6557] mb-6">当前词库暂无可刷单词，请先添加词汇。</p>
          <button
            onClick={onClose}
            className="w-full bg-[#1A1815] text-white py-3 rounded-xl font-medium hover:opacity-90 transition-opacity cursor-pointer"
          >
            返回
          </button>
        </div>
      </div>
    )
  }

  const statusActionLabel = currentVocabularyEntry.isMastered ? '加入学习中' : '加入已掌握'
  const noteButtonLabel = currentVocabularyEntry.note?.trim() ? '编辑笔记' : '记笔记'

  return (
    <div className="fixed inset-0 z-50 bg-[#F5F3EE] flex flex-col h-screen w-screen">
      <div className="flex items-center justify-between p-4 md:p-6 gap-3">
        <div className="flex-1 flex items-center gap-3 min-w-0">
          <span className="text-xs font-medium text-[#6B6557]/60 uppercase tracking-wider">
            {currentIndex + 1} / {total}
          </span>
          <span className="text-xs px-2 py-1 rounded-full bg-[#E8E3D8] text-[#6B6557] font-medium">
            {sourceMasterTypeLabel}词库
          </span>
          <p className="text-sm text-[#6B6557] truncate">{wordBookName}</p>
        </div>
        <button
          onClick={onClose}
          className="p-2 hover:bg-black/5 rounded-full transition-colors text-[#6B6557] cursor-pointer"
          aria-label="关闭沉浸式刷词"
        >
          <X size={24} />
        </button>
      </div>

      <div className="w-full h-1 bg-black/5">
        <div
          className="h-full bg-[#DA7756] transition-all duration-300 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="flex-1 flex items-center justify-center px-4 pt-4 pb-1 md:px-8 md:pt-8 md:pb-3 gap-2 md:gap-4">
        <button
          onClick={goToPrev}
          disabled={currentIndex === 0}
          className="h-12 w-12 md:h-14 md:w-14 rounded-full border border-[#1A1815]/10 bg-white text-[#1A1815] flex items-center justify-center transition-colors hover:bg-[#E8E3D8] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer shrink-0"
          aria-label="查看上一个单词"
        >
          <ChevronLeft size={26} />
        </button>

        <div className="w-full max-w-xl flex flex-col gap-6 md:gap-10">
          <div
            className="relative w-full min-h-[420px] md:min-h-[500px] cursor-pointer"
            style={{ touchAction: 'pan-y' }}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onClick={handleToggleDetail}
          >
            <div className="absolute inset-0 overflow-hidden bg-white rounded-3xl border border-[#1A1815]/5 shadow-xl shadow-[#6B6557]/10 p-8 md:p-10 text-center flex flex-col">
              <div className="mb-8">
                <h2 className="text-4xl md:text-5xl font-serif font-bold text-[#1A1815] mb-3 break-words">
                  {currentVocabularyEntry.text}
                </h2>
                {currentVocabularyEntry.itemType === 'word' && (
                  <PhoneticsDisplay
                    className="justify-center"
                    usPhonetic={currentVocabularyEntry.usPhonetic}
                    ukPhonetic={currentVocabularyEntry.ukPhonetic}
                    usAudioUrl={currentVocabularyEntry.usAudioUrl}
                    ukAudioUrl={currentVocabularyEntry.ukAudioUrl}
                  />
                )}
              </div>

              {!isExpanded ? (
                <div className="flex-1 flex items-center justify-center">
                  <p className="text-sm text-[#6B6557]/60 font-medium">点击查看释义</p>
                </div>
              ) : (
                <div className="flex-1 min-h-0 text-left max-w-md w-full mx-auto space-y-5 overflow-y-auto overscroll-contain pr-1 md:pr-2 custom-scrollbar">
                  {currentVocabularyEntry.itemType === 'phrase' ? (
                    <div>
                      <span className="text-xs text-[#6B6557]/60 uppercase tracking-wider font-bold">
                        短语释义
                      </span>
                      <p className="text-xl text-[#1A1815] font-medium mt-1">
                        {currentVocabularyEntry.senses[0]?.trs || '暂无释义'}
                      </p>
                    </div>
                  ) : (
                    <div>
                      <span className="text-xs text-[#6B6557]/60 uppercase tracking-wider font-bold">
                        词义列表
                      </span>
                      {currentVocabularyEntry.senses.length > 0 ? (
                        <ul className="mt-2 space-y-2">
                          {currentVocabularyEntry.senses.map((wordSense, index) => (
                            <li
                              key={`${wordSense.pos}-${index}`}
                              className="rounded-xl border border-[#1A1815]/10 bg-white/70 px-3 py-2"
                            >
                              <span className="text-xs text-[#6B6557] font-semibold">{wordSense.pos}</span>
                              <p className="text-[#1A1815] mt-1 leading-relaxed">{wordSense.trs}</p>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-[#1A1815]/80 mt-1 leading-relaxed">暂无释义</p>
                      )}
                    </div>
                  )}

                  {currentVocabularyEntry.note?.trim() && !isNoteEditorOpen && (
                    <div className="pt-4 border-t border-[#1A1815]/10">
                      <span className="text-xs text-[#6B6557]/60 uppercase tracking-wider font-bold">
                        我的笔记
                      </span>
                      <p className="text-[#1A1815]/80 mt-1 leading-relaxed break-words">
                        {currentVocabularyEntry.note}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="w-full max-w-lg mx-auto grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button
              type="button"
              onClick={handleOpenNoteEditor}
              className="h-12 rounded-2xl border border-[#1A1815]/20 bg-white text-[#1A1815] font-medium hover:bg-[#1A1815]/5 transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <NotebookPen size={18} />
              {noteButtonLabel}
            </button>
            <button
              onClick={handleToggleMasterType}
              className="h-12 rounded-2xl bg-[#1A1815] text-white font-medium hover:bg-[#1A1815]/90 hover:-translate-y-0.5 transition-all shadow-lg shadow-[#1A1815]/10 flex items-center justify-center gap-2 cursor-pointer"
            >
              <ArrowRightLeft size={18} />
              {statusActionLabel}
            </button>
          </div>
        </div>

        <button
          onClick={goToNext}
          disabled={currentIndex === total - 1}
          className="h-12 w-12 md:h-14 md:w-14 rounded-full border border-[#1A1815]/10 bg-white text-[#1A1815] flex items-center justify-center transition-colors hover:bg-[#E8E3D8] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer shrink-0"
          aria-label="查看下一个单词"
        >
          <ChevronRight size={26} />
        </button>
      </div>
      {isNoteEditorOpen && (
        <div
          className="fixed inset-0 z-[60] bg-black/35 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="word-note-title"
        >
          <div
            className="w-full max-w-2xl rounded-3xl border border-[#1A1815]/10 bg-white shadow-2xl shadow-black/10 p-6 md:p-8"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 mb-3">
              <h3 id="word-note-title" className="text-lg font-semibold text-[#1A1815]">
                词汇笔记 · {currentVocabularyEntry.text}
              </h3>
              <button
                type="button"
                onClick={handleCloseNoteEditor}
                className="h-10 w-10 rounded-full text-[#6B6557] hover:bg-[#1A1815]/5 transition-colors cursor-pointer flex items-center justify-center"
                aria-label="关闭笔记弹窗"
              >
                <X size={20} />
              </button>
            </div>

            <textarea
              value={noteDraft}
              onChange={(event) => setNoteDraft(event.target.value)}
              rows={9}
              maxLength={NOTE_MAX_LENGTH}
              placeholder="写下这个单词的记忆点、易错点或联想..."
              className="w-full min-h-[240px] resize-none rounded-xl border border-[#1A1815]/10 px-4 py-3 text-sm text-[#1A1815] placeholder:text-[#6B6557]/60 outline-none focus:border-[#1A1815]/30 focus:ring-2 focus:ring-[#1A1815]/10 transition-all"
            />

            <div className="mt-3 flex items-center justify-between gap-3">
              <span className="text-xs text-[#6B6557]">{noteDraft.length}/{NOTE_MAX_LENGTH}</span>
              <button
                type="button"
                onClick={handleSaveNote}
                className="h-11 rounded-full bg-[#1A1815] px-6 text-sm font-medium text-white hover:bg-[#1A1815]/90 transition-colors cursor-pointer"
              >
                保存笔记
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

