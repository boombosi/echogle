import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import {
  deleteVocabularyEntryFromWordBook,
  getWordBookList,
  getWordBookWords,
  updateWordNote,
  updateWordMasterType,
} from '@/api/wordBook'
import useLearningDurationReporter from '@/hooks/useLearningDurationReporter'
import type { UserVocabulary, WordBook } from '@/types'
import FlashcardMode from './components/FlashcardMode'
import WordBookDetailView from './components/WordBookDetailView'
import VocabularyDeleteModal from './components/VocabularyDeleteModal'

type MasterType = 'mastered' | 'unmastered'

interface MasterTypePageState {
  vocabularyEntries: UserVocabulary[]
  page: number
  total: number
  hasMore: boolean
  isLoading: boolean
  initialized: boolean
  errorMessage: string | null
}

const DEFAULT_PAGE_SIZE = 50

function createInitialMasterTypePageState(): MasterTypePageState {
  return {
    vocabularyEntries: [],
    page: 0,
    total: 0,
    hasMore: true,
    isLoading: false,
    initialized: false,
    errorMessage: null,
  }
}

/**
 * 单词本详情页：负责词汇分页、状态切换和沉浸式刷词流程。
 */
export default function WordBookDetailPage() {
  const navigate = useNavigate()
  const { id } = useParams()
  const wordBookId = (id ?? '').trim()
  const [wordBook, setWordBook] = useState<WordBook | null>(null)
  const [wordBookLoadError, setWordBookLoadError] = useState<string | null>(null)
  const [isLoadingWordBook, setIsLoadingWordBook] = useState(true)
  const [masterType, setMasterType] = useState<MasterType>('unmastered')
  const [masterTypePageStateMap, setMasterTypePageStateMap] = useState<Record<MasterType, MasterTypePageState>>({
    unmastered: createInitialMasterTypePageState(),
    mastered: createInitialMasterTypePageState(),
  })
  const [isFlashcardMode, setIsFlashcardMode] = useState(false)
  const [flashcardVocabularyEntries, setFlashcardVocabularyEntries] = useState<UserVocabulary[]>([])
  const [flashcardSourceMasterType, setFlashcardSourceMasterType] = useState<MasterType>('unmastered')
  const [flashcardStartIndex, setFlashcardStartIndex] = useState(0)
  const [deletingVocabularyEntry, setDeletingVocabularyEntry] = useState<UserVocabulary | null>(null)
  const [isDeletingVocabularyEntry, setIsDeletingVocabularyEntry] = useState(false)

  useLearningDurationReporter({
    sourceType: 'wordbook',
    enabled: Boolean(wordBook),
  })

  const masterTypePageStateMapRef = useRef(masterTypePageStateMap)

  useEffect(() => {
    masterTypePageStateMapRef.current = masterTypePageStateMap
  }, [masterTypePageStateMap])

  const updateMasterTypePageState = useCallback(
    (
      targetMasterType: MasterType,
      updater: (prevMasterTypePageState: MasterTypePageState) => MasterTypePageState
    ) => {
      setMasterTypePageStateMap(prevMasterTypePageStateMap => ({
        ...prevMasterTypePageStateMap,
        [targetMasterType]: updater(prevMasterTypePageStateMap[targetMasterType]),
      }))
    },
    []
  )

  const loadWordBookVocabularyEntries = useCallback(
    async (targetMasterType: MasterType, page: number, append: boolean) => {
      if (!wordBookId || !wordBook) return

      const currentMasterTypePageState = masterTypePageStateMapRef.current[targetMasterType]
      if (currentMasterTypePageState.isLoading) return

      updateMasterTypePageState(targetMasterType, prevMasterTypePageState => ({
        ...prevMasterTypePageState,
        isLoading: true,
        errorMessage: null,
      }))

      try {
        const pageResult = await getWordBookWords({
          wordBookId,
          masteryStatus: targetMasterType,
          page,
          pageSize: DEFAULT_PAGE_SIZE,
        })
        const total = pageResult.total
        const pageVocabularyEntries = pageResult.data

        updateMasterTypePageState(targetMasterType, prevMasterTypePageState => {
          const vocabularyEntries = append
            ? [...prevMasterTypePageState.vocabularyEntries, ...pageVocabularyEntries]
            : pageVocabularyEntries

          return {
            vocabularyEntries,
            page,
            total,
            hasMore: vocabularyEntries.length < total,
            isLoading: false,
            initialized: true,
            errorMessage: null,
          }
        })
      } catch (error) {
        console.error('加载词汇分页失败:', error)
        updateMasterTypePageState(targetMasterType, prevMasterTypePageState => ({
          ...prevMasterTypePageState,
          isLoading: false,
          // 请求失败后将分组标记为已初始化，阻断 useEffect 的自动重复拉取。
          initialized: true,
          hasMore: false,
          errorMessage: '词汇加载失败，请刷新页面重试',
        }))
      }
    },
    [updateMasterTypePageState, wordBook, wordBookId]
  )

  const refreshMasterTypeTotal = useCallback(async () => {
    if (!wordBookId || !wordBook) return

    try {
      const [unmasteredResult, masteredResult] = await Promise.all([
        getWordBookWords({
          wordBookId,
          masteryStatus: 'unmastered',
          page: 1,
          pageSize: 1,
        }),
        getWordBookWords({
          wordBookId,
          masteryStatus: 'mastered',
          page: 1,
          pageSize: 1,
        }),
      ])

      updateMasterTypePageState('unmastered', prevMasterTypePageState => ({
        ...prevMasterTypePageState,
        total: unmasteredResult.total,
        hasMore: prevMasterTypePageState.vocabularyEntries.length < unmasteredResult.total,
      }))

      updateMasterTypePageState('mastered', prevMasterTypePageState => ({
        ...prevMasterTypePageState,
        total: masteredResult.total,
        hasMore: prevMasterTypePageState.vocabularyEntries.length < masteredResult.total,
      }))
    } catch (error) {
      console.error('刷新词汇总数失败:', error)
    }
  }, [updateMasterTypePageState, wordBook, wordBookId])

  useEffect(() => {
    if (!wordBookId) {
      setIsLoadingWordBook(false)
      setWordBook(null)
      setWordBookLoadError(null)
      return
    }

    let ignore = false

    const loadWordBookDetail = async () => {
      setIsLoadingWordBook(true)
      setWordBookLoadError(null)
      setMasterType('unmastered')
      setDeletingVocabularyEntry(null)
      setIsDeletingVocabularyEntry(false)
      setMasterTypePageStateMap({
        unmastered: createInitialMasterTypePageState(),
        mastered: createInitialMasterTypePageState(),
      })

      try {
        const wordBooks = await getWordBookList()
        if (ignore) return

        const targetWordBook = wordBooks.find(currentWordBook => currentWordBook.id === wordBookId)
        if (!targetWordBook) {
          toast.error('未找到对应单词本')
          navigate('/word-books', { replace: true })
          return
        }

        const [unmasteredResult, masteredResult] = await Promise.all([
          getWordBookWords({
            wordBookId,
            masteryStatus: 'unmastered',
            page: 1,
            pageSize: DEFAULT_PAGE_SIZE,
          }),
          getWordBookWords({
            wordBookId,
            masteryStatus: 'mastered',
            page: 1,
            pageSize: 1,
          }),
        ])
        if (ignore) return

        const unmasteredTotal = unmasteredResult.total
        const masteredTotal = masteredResult.total

        // 先完成首批数据加载，再挂载单词本实体，避免触发额外的初始化请求。
        setWordBook(targetWordBook)
        setMasterTypePageStateMap({
          unmastered: {
            vocabularyEntries: unmasteredResult.data,
            page: 1,
            total: unmasteredTotal,
            hasMore: unmasteredResult.data.length < unmasteredTotal,
            isLoading: false,
            initialized: true,
            errorMessage: null,
          },
          mastered: {
            vocabularyEntries: [],
            page: 0,
            total: masteredTotal,
            hasMore: masteredTotal > 0,
            isLoading: false,
            initialized: false,
            errorMessage: null,
          },
        })
      } catch (error) {
        if (!ignore) {
          setWordBook(null)
          setWordBookLoadError('单词本详情加载失败，请刷新页面重试')
          console.error('加载单词本详情失败:', error)
        }
      } finally {
        if (!ignore) {
          setIsLoadingWordBook(false)
        }
      }
    }

    void loadWordBookDetail()
    return () => {
      ignore = true
    }
  }, [navigate, wordBookId])

  useEffect(() => {
    if (!wordBook || wordBookLoadError) return
    const currentMasterTypePageState = masterTypePageStateMap[masterType]
    if (currentMasterTypePageState.initialized) return
    void loadWordBookVocabularyEntries(masterType, 1, false)
  }, [loadWordBookVocabularyEntries, masterType, masterTypePageStateMap, wordBook, wordBookLoadError])

  useEffect(() => {
    if (!wordBook || wordBookLoadError) return

    const handleScroll = () => {
      const currentMasterTypePageState = masterTypePageStateMapRef.current[masterType]
      if (!currentMasterTypePageState.initialized) return
      if (!currentMasterTypePageState.hasMore) return
      if (currentMasterTypePageState.isLoading) return

      const scrollBottom = window.innerHeight + window.scrollY
      const pageBottom = document.documentElement.offsetHeight
      if (pageBottom - scrollBottom > 180) return

      void loadWordBookVocabularyEntries(masterType, currentMasterTypePageState.page + 1, true)
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', handleScroll)
    }
  }, [loadWordBookVocabularyEntries, masterType, wordBook, wordBookLoadError])

  useEffect(() => {
    if (!deletingVocabularyEntry) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKeyDown = (event: KeyboardEvent) => {
      // 删除请求提交中时禁止关闭，避免产生“删除结果未知”的交互歧义。
      if (event.key !== 'Escape' || isDeletingVocabularyEntry) return
      setDeletingVocabularyEntry(null)
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [deletingVocabularyEntry, isDeletingVocabularyEntry])

  const currentMasterTypePageState = masterTypePageStateMap[masterType]
  const currentVocabularyEntries = currentMasterTypePageState.vocabularyEntries

  const handleStartFlashcard = (startVocabularyEntryId?: string) => {
    if (currentVocabularyEntries.length === 0) return

    const rawIndex =
      startVocabularyEntryId == null
        ? 0
        : currentVocabularyEntries.findIndex(vocabularyEntry => vocabularyEntry.id === startVocabularyEntryId)

    setFlashcardVocabularyEntries(currentVocabularyEntries)
    setFlashcardSourceMasterType(masterType)
    setFlashcardStartIndex(rawIndex >= 0 ? rawIndex : 0)
    setIsFlashcardMode(true)
  }

  const handleToggleVocabularyEntryMasterType = async (
    vocabularyEntryId: string,
    nextMasterType: 'mastered' | 'unmastered'
  ) => {
    if (!wordBookId) return

    const currentMasterType: MasterType = nextMasterType === 'mastered' ? 'unmastered' : 'mastered'
    try {
      await updateWordMasterType({
        wordBookId,
        vocabularyId: vocabularyEntryId,
        masteryStatus: nextMasterType,
      })

      const targetMasterTypePageState = masterTypePageStateMapRef.current[nextMasterType]
      await Promise.all([
        loadWordBookVocabularyEntries(currentMasterType, 1, false),
        targetMasterTypePageState.initialized
          ? loadWordBookVocabularyEntries(nextMasterType, 1, false)
          : Promise.resolve(),
        refreshMasterTypeTotal(),
      ])
    } catch (error) {
      console.error('更新词汇掌握状态失败:', error)
    }
  }

  const handleRequestDeleteVocabularyEntry = (vocabularyEntryId: string) => {
    // 从当前可见列表里定位词条，确保弹窗文案展示的是用户刚刚点击的目标。
    const targetVocabularyEntry = masterTypePageStateMapRef.current[masterType].vocabularyEntries.find(
      vocabularyEntry => vocabularyEntry.id === vocabularyEntryId
    )
    if (!targetVocabularyEntry) {
      toast.error('未找到要删除的词条')
      return
    }

    setDeletingVocabularyEntry(targetVocabularyEntry)
  }

  const handleDeleteVocabularyEntry = async () => {
    if (!wordBookId || !deletingVocabularyEntry) return

    setIsDeletingVocabularyEntry(true)

    try {
      await deleteVocabularyEntryFromWordBook({
        wordBookId,
        vocabularyId: deletingVocabularyEntry.id,
      })

      setDeletingVocabularyEntry(null)
      await Promise.all([
        loadWordBookVocabularyEntries(masterType, 1, false),
        refreshMasterTypeTotal(),
      ])
      toast.success('词条删除成功')
    } catch (error) {
      console.error('删除词汇失败:', error)
      toast.error('删除词条失败，请稍后重试')
    } finally {
      setIsDeletingVocabularyEntry(false)
    }
  }

  const handleUpdateVocabularyEntryNote = async (
    vocabularyEntryId: string,
    note: string
  ): Promise<string | null> => {
    if (!wordBookId) {
      throw new Error('wordBookId 不能为空')
    }

    // 与后端规则保持一致：空白笔记统一按 null 入库。
    const normalizedNote = note.trim().length === 0 ? null : note
    await updateWordNote({
      id: vocabularyEntryId,
      wordBookId,
      note: normalizedNote,
    })

    setMasterTypePageStateMap(prevMasterTypePageStateMap => ({
      mastered: {
        ...prevMasterTypePageStateMap.mastered,
        vocabularyEntries: prevMasterTypePageStateMap.mastered.vocabularyEntries.map(vocabularyEntry =>
          vocabularyEntry.id === vocabularyEntryId
            ? { ...vocabularyEntry, note: normalizedNote ?? undefined }
            : vocabularyEntry
        ),
      },
      unmastered: {
        ...prevMasterTypePageStateMap.unmastered,
        vocabularyEntries: prevMasterTypePageStateMap.unmastered.vocabularyEntries.map(vocabularyEntry =>
          vocabularyEntry.id === vocabularyEntryId
            ? { ...vocabularyEntry, note: normalizedNote ?? undefined }
            : vocabularyEntry
        ),
      },
    }))
    return normalizedNote
  }

  const masteredTotal = masterTypePageStateMap.mastered.total
  const unmasteredTotal = masterTypePageStateMap.unmastered.total

  const flashcardWordBookName = useMemo(() => wordBook?.name ?? '', [wordBook?.name])

  if (isLoadingWordBook) {
    return (
      <div className="p-8 max-w-3xl mx-auto text-center py-20">
        <p className="text-lg text-stone">单词本加载中...</p>
      </div>
    )
  }

  if (!wordBook) {
    return (
      <div className="p-8 max-w-3xl mx-auto text-center py-20">
        <p className="text-xl text-stone">{wordBookLoadError ?? '单词本不存在或已被删除'}</p>
      </div>
    )
  }

  if (isFlashcardMode) {
    return (
      <FlashcardMode
        vocabularyEntries={flashcardVocabularyEntries}
        wordBookName={flashcardWordBookName}
        sourceMasterType={flashcardSourceMasterType}
        initialIndex={flashcardStartIndex}
        onClose={() => setIsFlashcardMode(false)}
        onUpdateMasterType={handleToggleVocabularyEntryMasterType}
        onUpdateVocabularyEntryNote={handleUpdateVocabularyEntryNote}
      />
    )
  }

  return (
    <>
      <WordBookDetailView
        wordBook={wordBook}
        masterType={masterType}
        vocabularyEntries={currentVocabularyEntries}
        masteredTotal={masteredTotal}
        unmasteredTotal={unmasteredTotal}
        isLoadingVocabularyEntries={currentMasterTypePageState.isLoading}
        hasMoreVocabularyEntries={currentMasterTypePageState.hasMore}
        vocabularyLoadErrorMessage={currentMasterTypePageState.errorMessage}
        onMasterTypeChange={setMasterType}
        onBack={() => navigate('/word-books')}
        onStartFlashcard={handleStartFlashcard}
        onToggleVocabularyEntryMasterType={handleToggleVocabularyEntryMasterType}
        onRequestDeleteVocabularyEntry={handleRequestDeleteVocabularyEntry}
      />

      <VocabularyDeleteModal
        deletingVocabularyEntry={deletingVocabularyEntry}
        isDeletingVocabularyEntry={isDeletingVocabularyEntry}
        onClose={() => {
          if (isDeletingVocabularyEntry) return
          setDeletingVocabularyEntry(null)
        }}
        onDeleteVocabularyEntry={handleDeleteVocabularyEntry}
      />
    </>
  )
}
