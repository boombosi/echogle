import { ArrowLeft, Play } from 'lucide-react'
import type { UserVocabulary, WordBook } from '@/types'
import PhoneticsDisplay from '@/components/common/PhoneticsDisplay'
import EmptyState from './EmptyState'
import WordActionButtons from './WordActionButtons'

interface WordBookDetailViewProps {
  wordBook: WordBook
  masterType: 'unmastered' | 'mastered'
  vocabularyEntries: UserVocabulary[]
  unmasteredTotal: number
  masteredTotal: number
  isLoadingVocabularyEntries: boolean
  hasMoreVocabularyEntries: boolean
  vocabularyLoadErrorMessage: string | null
  onMasterTypeChange: (nextMasterType: 'unmastered' | 'mastered') => void
  onBack: () => void
  onStartFlashcard: (startVocabularyEntryId?: string) => void
  onToggleVocabularyEntryMasterType: (
    vocabularyEntryId: string,
    nextMasterType: 'mastered' | 'unmastered'
  ) => void
  onRequestDeleteVocabularyEntry: (vocabularyEntryId: string) => void
}

/**
 * 单词本详情视图：词汇列表、掌握分类和沉浸式刷词入口。
 */
export default function WordBookDetailView({
  wordBook,
  masterType,
  vocabularyEntries,
  unmasteredTotal,
  masteredTotal,
  isLoadingVocabularyEntries,
  hasMoreVocabularyEntries,
  vocabularyLoadErrorMessage,
  onMasterTypeChange,
  onBack,
  onStartFlashcard,
  onToggleVocabularyEntryMasterType,
  onRequestDeleteVocabularyEntry,
}: WordBookDetailViewProps) {
  const currentTotal = masterType === 'unmastered' ? unmasteredTotal : masteredTotal

  return (
    <div className="min-h-screen bg-cream animate-fade-in">
      <div className="max-w-4xl mx-auto w-full space-y-8 p-4 md:p-8 lg:p-12">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
          <div className="space-y-3 flex-1">
            <div className="flex items-center gap-3">
              <button
                onClick={onBack}
                className="w-10 h-10 -ml-2 rounded-full hover:bg-charcoal/5 flex items-center justify-center text-stone transition-colors cursor-pointer"
                title="返回列表"
              >
                <ArrowLeft size={24} />
              </button>
              <h1 className="text-3xl md:text-5xl font-serif font-bold text-charcoal tracking-tight">
                {wordBook.name}
              </h1>
            </div>
            <p className="text-stone text-base md:text-lg max-w-xl leading-relaxed pl-1">
              {wordBook.description || '暂无描述'}
            </p>
          </div>

          <button
            onClick={() => onStartFlashcard()}
            className="bg-charcoal text-white px-6 py-3 rounded-full flex items-center gap-2 font-medium hover:scale-105 transition-transform shadow-lg shadow-charcoal/10 cursor-pointer self-start md:self-center disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
            disabled={vocabularyEntries.length === 0}
            title="进入沉浸式刷词"
          >
            <Play size={18} fill="currentColor" />
            沉浸式刷词
          </button>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-charcoal/5 pb-6">
          <div className="bg-sand/50 p-1 rounded-lg inline-flex self-start">
            <button
              onClick={() => onMasterTypeChange('unmastered')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                masterType === 'unmastered'
                  ? 'bg-charcoal text-white shadow-sm'
                  : 'text-stone hover:bg-charcoal/5'
              }`}
            >
              学习中 ({unmasteredTotal})
            </button>
            <button
              onClick={() => onMasterTypeChange('mastered')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                masterType === 'mastered'
                  ? 'bg-charcoal text-white shadow-sm'
                  : 'text-stone hover:bg-charcoal/5'
              }`}
            >
              已掌握 ({masteredTotal})
            </button>
          </div>
          <p className="text-sm text-stone">当前词库 {currentTotal} 个词条</p>
        </div>

        <div className="space-y-4">
          {vocabularyEntries.length === 0 && !isLoadingVocabularyEntries && vocabularyLoadErrorMessage ? (
            <div className="text-center py-20 text-stone">
              <p className="text-lg">{vocabularyLoadErrorMessage}</p>
            </div>
          ) : vocabularyEntries.length === 0 && !isLoadingVocabularyEntries ? (
            <EmptyState masterType={masterType} />
          ) : (
            vocabularyEntries.map((vocabularyEntry) => {
              const hasNote = Boolean(vocabularyEntry.note?.trim())

              return (
                <div
                  key={vocabularyEntry.id}
                  className="bg-sand rounded-2xl p-5 md:p-6 group transition-transform duration-200 hover:-translate-y-1 cursor-pointer"
                  onClick={() => onStartFlashcard(vocabularyEntry.id)}
                  title="点击进入沉浸式刷词"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex-grow min-w-0">
                      <div className="flex items-baseline gap-3 mb-1 flex-wrap">
                        <h3 className="text-2xl font-bold font-serif text-charcoal">{vocabularyEntry.text}</h3>
                        <span className="text-xs px-2 py-0.5 rounded bg-charcoal/10 text-stone">
                          {vocabularyEntry.itemType === 'phrase' ? '短语' : '单词'}
                        </span>
                        {vocabularyEntry.itemType === 'word' && (vocabularyEntry.usPhonetic || vocabularyEntry.ukPhonetic) && (
                          <PhoneticsDisplay
                            usPhonetic={vocabularyEntry.usPhonetic}
                            ukPhonetic={vocabularyEntry.ukPhonetic}
                            usAudioUrl={vocabularyEntry.usAudioUrl}
                            ukAudioUrl={vocabularyEntry.ukAudioUrl}
                          />
                        )}
                      </div>

                      {vocabularyEntry.itemType === 'phrase' ? (
                        <p
                          className="text-charcoal font-medium mb-2 truncate"
                          title={vocabularyEntry.senses[0]?.trs || '暂无释义'}
                        >
                          {vocabularyEntry.senses[0]?.trs || '暂无释义'}
                        </p>
                      ) : (
                        <div className="mb-2 space-y-1.5">
                          {vocabularyEntry.senses.length > 0 ? (
                            vocabularyEntry.senses.map((wordSense, index) => (
                              <p key={`${wordSense.pos}-${index}`} className="text-charcoal leading-relaxed">
                                <span className="text-stone mr-1">{wordSense.pos}</span>
                                {wordSense.trs}
                              </p>
                            ))
                          ) : (
                            <p className="text-charcoal">暂无释义</p>
                          )}
                        </div>
                      )}

                      {hasNote && (
                        <p
                          className="mt-3 text-sm text-stone bg-white/60 rounded-lg px-3 py-2 truncate"
                          title={vocabularyEntry.note}
                          onClick={(event) => event.stopPropagation()}
                        >
                          笔记：{vocabularyEntry.note}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-col gap-2" onClick={(event) => event.stopPropagation()}>
                      <WordActionButtons
                        vocabularyEntryId={vocabularyEntry.id}
                        isMastered={vocabularyEntry.isMastered}
                        onToggleVocabularyEntryMasterType={onToggleVocabularyEntryMasterType}
                        onRequestDeleteVocabularyEntry={onRequestDeleteVocabularyEntry}
                      />
                    </div>
                  </div>
                </div>
              )
            })
          )}

          {isLoadingVocabularyEntries && (
            <p className="text-sm text-stone text-center py-3">词汇加载中...</p>
          )}
          {!hasMoreVocabularyEntries && vocabularyEntries.length > 0 && (
            <p className="text-xs text-stone/80 text-center py-3">已经到底了</p>
          )}
        </div>
      </div>
    </div>
  )
}

