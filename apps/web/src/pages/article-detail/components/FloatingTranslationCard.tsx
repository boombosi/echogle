import { Check, ChevronDown, Loader2, SlidersHorizontal, X } from 'lucide-react'
import { useEffect, useState, type CSSProperties } from 'react'
import PhoneticsDisplay from '@/components/common/PhoneticsDisplay'
import { toast } from 'sonner'
import { addWord, checkWordInBook, updateWordNote } from '@/api/wordBook'
import type { AddWordRequest } from '@/api/wordBook'
import type { LexicalItem, UserVocabulary, WordBook, Sense } from '@/types'

interface FloatingTranslationCardProps {
  annotation: LexicalItem
  onClose: () => void
  position: { top: number; left: number }
  isDictionaryLoading?: boolean
  wordBooks: WordBook[]
  defaultWordBookId: string | null
  isWordBookReadonly?: boolean
}

const NOTE_MAX_LENGTH = 1000
const MAX_WORDS_PER_BOOK = 10000

function getRenderableSenses(annotation: LexicalItem): Sense[] {
  const senses = annotation.dictionary?.senses ?? []
  return senses
    .map((sense) => ({
      pos: (sense.pos ?? '').trim(),
      trs: (sense.trs ?? '').trim(),
    }))
    .filter((sense) => Boolean(sense.trs))
}

function normalizeOptionalText(text?: string | null): string | undefined {
  const trimmed = text?.trim()
  return trimmed ? trimmed : undefined
}

function getContextFallbackSenses(annotation: LexicalItem): Sense[] {
  const contextTrs = normalizeOptionalText(annotation.trs)
  if (!contextTrs) return []

  return [{
    pos: annotation.itemType === 'word' ? (normalizeOptionalText(annotation.pos) ?? '') : '',
    trs: contextTrs,
  }]
}

function getSensesForRequest(annotation: LexicalItem): Sense[] {
  const dictionarySenses = getRenderableSenses(annotation)
  if (dictionarySenses.length > 0) return dictionarySenses
  return getContextFallbackSenses(annotation)
}

/**
 * 构建添加单词的请求参数
 */
function buildAddWordRequest(annotation: LexicalItem, wordBookId: string, note: string | null): AddWordRequest {
  const contextPos = annotation.itemType === 'word' ? normalizeOptionalText(annotation.pos) : undefined
  const contextTrs = normalizeOptionalText(annotation.trs)
  return {
    wordBookId,
    term: annotation.term,
    itemType: annotation.itemType === 'word' ? 1 : 2,
    usPhonetic: annotation.dictionary?.phonetics?.us?.symbol ?? '',
    ukPhonetic: annotation.dictionary?.phonetics?.uk?.symbol ?? '',
    usAudioUrl: annotation.dictionary?.phonetics?.us?.audioUrl ?? '',
    ukAudioUrl: annotation.dictionary?.phonetics?.uk?.audioUrl ?? '',
    senses: getSensesForRequest(annotation),
    contextPos,
    contextTrs,
    note,
  }
}

/**
 * 统一笔记入参：空白内容按 null 处理，和后端存储语义保持一致。
 */
function normalizeNote(note: string): string | null {
  const trimmed = note.trim()
  return trimmed.length === 0 ? null : note
}

/**
 * 单词/短语悬浮释义卡片。
 */
export default function FloatingTranslationCard({
  annotation,
  onClose,
  position,
  isDictionaryLoading = false,
  wordBooks,
  defaultWordBookId,
  isWordBookReadonly = false,
}: FloatingTranslationCardProps) {
  const isPhrase = annotation.itemType === 'phrase'
  const contextPartOfSpeech = !isPhrase ? (annotation.pos ?? '').trim() : ''
  const contextMeaning = annotation.trs?.trim() || ''
  const senses = getRenderableSenses(annotation)
  const hasWordBooks = wordBooks.length > 0

  const ukPhonetic = annotation.dictionary?.phonetics?.uk?.symbol?.trim() || ''
  const usPhonetic = annotation.dictionary?.phonetics?.us?.symbol?.trim() || ''

  const [isCustomAddModalOpen, setIsCustomAddModalOpen] = useState(false)
  const [selectedWordBookId, setSelectedWordBookId] = useState('')
  const [noteDraft, setNoteDraft] = useState('')
  const [isWordBookDropdownOpen, setIsWordBookDropdownOpen] = useState(false)

  // 默认单词本状态
  const [isInDefaultBook, setIsInDefaultBook] = useState(false)
  const [isAddingToDefault, setIsAddingToDefault] = useState(false)

  // 自定义添加弹窗中：目标单词本的词条状态
  const [selectedBookDetail, setSelectedBookDetail] = useState<UserVocabulary | null>(null)
  const [isCheckingSelectedBook, setIsCheckingSelectedBook] = useState(false)
  const [isAddingCustom, setIsAddingCustom] = useState(false)

  // 悬浮窗打开时并行查询默认单词本状态
  useEffect(() => {
    if (isWordBookReadonly) {
      setIsInDefaultBook(false)
      return
    }
    if (!defaultWordBookId || !annotation.term) return
    let ignore = false
    setIsInDefaultBook(false)
    const check = async () => {
      try {
        const detail = await checkWordInBook({ wordBookId: defaultWordBookId, term: annotation.term })
        if (!ignore && detail?.id) {
          setIsInDefaultBook(true)
        }
      } catch { /* 查不到说明不在 */ }
    }
    void check()
    return () => { ignore = true }
  }, [isWordBookReadonly, defaultWordBookId, annotation.term])

  // 加入默认单词本
  const handleAddToDefaultBook = async () => {
    if (isWordBookReadonly || !defaultWordBookId || isInDefaultBook || isDictionaryLoading) return
    const defaultBook = wordBooks.find((wb) => wb.id === defaultWordBookId)
    if (defaultBook && defaultBook.totalCount >= MAX_WORDS_PER_BOOK) {
      toast.error('默认单词本词条数量已达上限（10000）')
      return
    }
    setIsAddingToDefault(true)
    try {
      await addWord(buildAddWordRequest(annotation, defaultWordBookId, null))
      setIsInDefaultBook(true)
      toast.success('已添加到默认单词本')
    } catch { /* axios 拦截器处理 */ } finally {
      setIsAddingToDefault(false)
    }
  }

  // 自定义添加弹窗
  const handleOpenCustomAddModal = () => {
    if (isWordBookReadonly) return
    const firstId = wordBooks[0]?.id ?? ''
    setSelectedWordBookId(firstId)
    setNoteDraft('')
    setSelectedBookDetail(null)
    setIsCustomAddModalOpen(true)
  }

  // 切换单词本时查询状态
  useEffect(() => {
    if (!selectedWordBookId || !annotation.term || !isCustomAddModalOpen) return
    let ignore = false
    setIsCheckingSelectedBook(true)
    setSelectedBookDetail(null)
    setNoteDraft('')
    const check = async () => {
      try {
        const detail = await checkWordInBook({ wordBookId: selectedWordBookId, term: annotation.term })
        if (ignore) return
        if (detail?.id) {
          setSelectedBookDetail(detail)
          setNoteDraft(detail.note ?? '')
        }
      } catch { /* 查不到说明不在 */ } finally {
        if (!ignore) setIsCheckingSelectedBook(false)
      }
    }
    void check()
    return () => { ignore = true }
  }, [selectedWordBookId, annotation.term, isCustomAddModalOpen])

  const isAlreadyInSelectedBook = Boolean(selectedBookDetail?.id)

  // 确认添加或更新笔记
  const handleConfirmCustomAdd = async () => {
    if (isWordBookReadonly || !selectedWordBookId || isDictionaryLoading) return
    setIsAddingCustom(true)
    try {
      if (isAlreadyInSelectedBook && selectedBookDetail?.id) {
        await updateWordNote({
          id: selectedBookDetail.id,
          wordBookId: selectedWordBookId,
          note: normalizeNote(noteDraft),
        })
        toast.success('笔记已更新')
      } else {
        const targetBook = wordBooks.find((wb) => wb.id === selectedWordBookId)
        if (targetBook && targetBook.totalCount >= MAX_WORDS_PER_BOOK) {
          toast.error('该单词本词条数量已达上限（10000）')
          return
        }
        await addWord(buildAddWordRequest(annotation, selectedWordBookId, normalizeNote(noteDraft)))
        toast.success('已添加到单词本')
      }
      setIsCustomAddModalOpen(false)
    } catch { /* axios 拦截器处理 */ } finally {
      setIsAddingCustom(false)
    }
  }

  // Esc 关闭弹窗
  useEffect(() => {
    if (!isCustomAddModalOpen) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsCustomAddModalOpen(false)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isCustomAddModalOpen])

  const selectedWordBookName = wordBooks.find((wb) => wb.id === selectedWordBookId)?.name || '未选择单词本'

  return (
    <>
      <div
        className="
          fixed bottom-0 left-0 right-0 z-50
          w-full rounded-t-2xl border-t border-charcoal/10
          shadow-[0_-4px_20px_rgba(0,0,0,0.1)]
          bg-white
          md:absolute md:bottom-auto md:right-auto md:border-t-0
          md:w-[380px] md:rounded-2xl md:border md:shadow-[0_4px_30px_rgba(0,0,0,0.15)]
          md:top-[var(--card-top)] md:left-[var(--card-left)]
          md:-translate-x-1/2
          animate-in slide-in-from-bottom duration-300 md:duration-200 md:zoom-in-95 md:slide-in-from-bottom-0
        "
        style={{ '--card-top': `${position.top}px`, '--card-left': `${position.left}px` } as CSSProperties}
      >
        <div className="p-5 md:p-5 relative md:w-full max-w-3xl mx-auto md:max-w-none">
          <button
            onClick={onClose}
            aria-label="关闭"
            className="absolute top-3 right-3 p-1.5 text-stone/60 hover:text-charcoal transition-colors hover:bg-stone/10 rounded-full"
          >
            <X className="w-5 h-5 md:w-4 md:h-4" />
          </button>

          <div className="mb-4 pr-8 md:mb-3 md:pr-6">
            <div className="flex items-baseline gap-3 md:gap-2 flex-wrap">
              <span className="font-serif font-bold text-2xl md:text-xl text-charcoal">{annotation.term}</span>
              <span className="text-xs px-2 py-0.5 rounded bg-stone/10 text-stone">
                {isPhrase ? '短语' : '单词'}
              </span>
            </div>
          </div>

          {contextPartOfSpeech && (
            <div className="mb-3 md:mb-2.5">
              <div className="text-sm text-charcoal leading-relaxed">
                <span className="italic text-xs px-2 py-0.5 bg-stone/10 rounded font-medium text-stone">
                  {contextPartOfSpeech}
                </span>
              </div>
            </div>
          )}

          <div className="mb-4 md:mb-3">
            <div className="text-charcoal font-medium text-lg md:text-base leading-relaxed">
              {contextMeaning || '暂无上下文翻译'}
            </div>
          </div>

          <div className="pt-4 md:pt-3 border-t border-gray-100 mt-4 md:mt-2 animate-in fade-in slide-in-from-top-1">
            <div className="text-sm font-bold text-charcoal mb-2 md:mb-1.5">词典信息</div>

            {!isPhrase && (usPhonetic || ukPhonetic) && (
              <PhoneticsDisplay
                className="mb-2 md:mb-1.5"
                usPhonetic={usPhonetic}
                ukPhonetic={ukPhonetic}
                usAudioUrl={annotation.dictionary?.phonetics?.us?.audioUrl}
                ukAudioUrl={annotation.dictionary?.phonetics?.uk?.audioUrl}
              />
            )}

            {isDictionaryLoading ? (
              <div className="flex items-center gap-2 text-sm text-stone py-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                正在查询词典...
              </div>
            ) : senses.length > 0 ? (
              <ul className="space-y-1.5 max-h-[240px] overflow-y-auto pr-2 custom-scrollbar">
                {senses.map((sense, idx) => (
                  <li key={`${sense.pos}-${sense.trs}-${idx}`} className="text-sm text-charcoal leading-relaxed">
                    {!isPhrase && sense.pos && (
                      <span className="italic text-xs px-2 py-0.5 bg-stone/10 rounded font-medium text-stone mr-2">
                        {sense.pos}
                      </span>
                    )}
                    <span>{sense.trs}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-stone italic py-1">暂无完整词典数据</p>
            )}
          </div>

          {hasWordBooks && (
            <div className="mt-5 pt-4 border-t border-charcoal/10">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={handleAddToDefaultBook}
                  disabled={isWordBookReadonly || isInDefaultBook || isAddingToDefault || isDictionaryLoading || !defaultWordBookId}
                  className={`h-11 rounded-xl text-sm font-medium transition-colors inline-flex items-center justify-center gap-1.5 ${
                    isInDefaultBook
                      ? 'bg-stone/10 text-stone cursor-default'
                      : 'bg-charcoal text-white hover:bg-charcoal/90 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed'
                  }`}
                  aria-label={isInDefaultBook ? '已在默认单词本中' : '加入默认单词本'}
                >
                  {isInDefaultBook ? (
                    <><Check className="h-4 w-4" />已在默认单词本中</>
                  ) : isAddingToDefault ? (
                    <><Loader2 className="h-4 w-4 animate-spin" />添加中...</>
                  ) : (
                    <><Check className="h-4 w-4" />加入默认单词本</>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleOpenCustomAddModal}
                  disabled={isWordBookReadonly || isDictionaryLoading}
                  className="h-11 rounded-xl border border-charcoal/20 text-charcoal text-sm font-medium hover:bg-charcoal/5 transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
                  aria-label="打开自定义添加弹窗"
                >
                  <SlidersHorizontal className="h-4 w-4" />
                  自定义添加
                </button>
              </div>
              {isWordBookReadonly && (
                <p className="mt-2 text-xs text-stone text-center">
                  测试页只读预览，不执行添加操作
                </p>
              )}
            </div>
          )}

          {!hasWordBooks && (
            <div className="mt-5 pt-4 border-t border-charcoal/10">
              <p className="text-sm text-stone text-center">请先创建单词本</p>
            </div>
          )}
        </div>
      </div>

      {isCustomAddModalOpen && !isWordBookReadonly && (
        <div
          className="fixed inset-0 z-[70] bg-charcoal/40 backdrop-blur-sm flex items-end md:items-center justify-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="custom-add-word-book-title"
        >
          <div className="w-full md:max-w-[640px] rounded-t-2xl md:rounded-2xl bg-white shadow-2xl shadow-charcoal/15 p-10 animate-in slide-in-from-bottom duration-200 md:zoom-in-95 md:slide-in-from-bottom-0">
            <div className="flex items-center justify-between mb-5">
              <h3 id="custom-add-word-book-title" className="text-xl font-semibold text-charcoal">
                添加到单词本
              </h3>
              <button
                type="button"
                onClick={() => setIsCustomAddModalOpen(false)}
                className="h-9 w-9 rounded-full text-stone hover:bg-charcoal/5 hover:text-charcoal transition-colors flex items-center justify-center cursor-pointer"
                aria-label="关闭自定义添加弹窗"
              >
                <X size={18} />
              </button>
            </div>

            <p className="text-base text-stone mb-6">
              将 <span className="font-medium text-charcoal">{annotation.term}</span> 添加到指定单词本
            </p>

            {/* 下拉选择单词本 */}
            <div className="mb-6">
              <span className="text-sm font-medium text-stone mb-2 block">单词本</span>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setIsWordBookDropdownOpen((prev) => !prev)}
                  className="w-full h-11 rounded-xl border border-charcoal/15 bg-white px-4 text-sm text-charcoal flex items-center justify-between hover:border-charcoal/30 transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    {selectedWordBookName}
                    {wordBooks.find((w) => w.id === selectedWordBookId)?.isDefault && (
                      <span className="text-[10px] px-1.5 py-px rounded bg-stone/10 text-stone">默认</span>
                    )}
                  </span>
                  <ChevronDown className={`h-4 w-4 text-stone transition-transform ${isWordBookDropdownOpen ? 'rotate-180' : ''}`} />
                </button>
                {isWordBookDropdownOpen && (
                  <div className="absolute top-full left-0 right-0 mt-1 rounded-xl border border-charcoal/10 bg-white shadow-lg shadow-charcoal/10 py-1 z-10">
                    {wordBooks.map((wb) => (
                      <button
                        key={wb.id}
                        type="button"
                        onClick={() => { setSelectedWordBookId(wb.id); setIsWordBookDropdownOpen(false) }}
                        className={`w-full px-4 py-2.5 text-sm text-left flex items-center justify-between hover:bg-stone/5 transition-colors cursor-pointer ${
                          selectedWordBookId === wb.id ? 'text-charcoal font-medium' : 'text-charcoal/80'
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          {wb.name}
                          {wb.isDefault && (
                            <span className="text-[10px] px-1.5 py-px rounded bg-stone/10 text-stone">默认</span>
                          )}
                        </span>
                        {selectedWordBookId === wb.id && <Check className="h-3.5 w-3.5 text-charcoal" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* 已存在提示 */}
            {isAlreadyInSelectedBook && (
              <div className="mb-4 px-4 py-3 rounded-xl bg-stone/5 border border-stone/10 text-sm text-stone">
                该单词已在此单词本中，可编辑笔记后更新
              </div>
            )}

            {/* 笔记 */}
            <div className="mb-7">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-stone">笔记（可选）</span>
                <span className="text-[11px] text-stone/60">{noteDraft.length}/{NOTE_MAX_LENGTH}</span>
              </div>
              <textarea
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
                rows={6}
                maxLength={NOTE_MAX_LENGTH}
                placeholder="写下记忆点..."
                className="w-full resize-none rounded-xl border border-charcoal/10 bg-stone/5 px-4 py-3 text-sm text-charcoal placeholder:text-stone/50 outline-none focus:border-charcoal/25 focus:bg-white transition-all"
              />
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setIsCustomAddModalOpen(false)}
                className="flex-1 h-11 rounded-xl border border-charcoal/15 text-charcoal text-sm font-medium hover:bg-charcoal/5 transition-colors cursor-pointer"
              >
                取消
              </button>
              <button
                type="button"
                onClick={handleConfirmCustomAdd}
                disabled={isAddingCustom || isCheckingSelectedBook || isDictionaryLoading}
                className="flex-1 h-11 rounded-xl bg-charcoal text-white text-sm font-medium hover:bg-charcoal/90 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isAddingCustom ? '添加中...' : isCheckingSelectedBook ? '检查中...' : isAlreadyInSelectedBook ? '更新笔记' : '确认添加'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
