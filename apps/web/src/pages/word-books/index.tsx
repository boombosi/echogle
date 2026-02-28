import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { useNavigate } from 'react-router-dom'
import {
  createWordBook,
  deleteWordBook,
  getWordBookList,
  updateDefaultWordBook,
  updateWordBook,
} from '@/api/wordBook'
import type { WordBook } from '@/types'
import WordBookDeleteModal from './components/WordBookDeleteModal'
import WordBookFormModal, { type WordBookDraft } from './components/WordBookFormModal'
import WordBookLibraryView from './components/WordBookLibraryView'

const MAX_WORD_BOOKS = 10

/**
 * 创建空白单词本草稿。
 */
function createInitialWordBookDraft(): WordBookDraft {
  return {
    name: '',
    description: '',
  }
}

/**
 * 由现有单词本生成编辑草稿。
 */
function createWordBookDraft(wordBook: WordBook): WordBookDraft {
  return {
    name: wordBook.name,
    description: wordBook.description ?? '',
  }
}

/**
 * 单词本列表页。
 */
export default function WordBooksPage() {
  const navigate = useNavigate()
  const [wordBooks, setWordBooks] = useState<WordBook[]>([])
  const [isLoadingWordBooks, setIsLoadingWordBooks] = useState(false)
  const [isCreateWordBookModalOpen, setIsCreateWordBookModalOpen] = useState(false)
  const [isEditWordBookModalOpen, setIsEditWordBookModalOpen] = useState(false)
  const [editingWordBookId, setEditingWordBookId] = useState<string | null>(null)
  const [deletingWordBook, setDeletingWordBook] = useState<WordBook | null>(null)
  const [wordBookDraft, setWordBookDraft] = useState<WordBookDraft>(createInitialWordBookDraft)

  const loadWordBooks = async () => {
    setIsLoadingWordBooks(true)
    try {
      const result = await getWordBookList()
      setWordBooks(result)
    } catch (error) {
      console.error('获取单词本列表失败:', error)
      setWordBooks([])
    } finally {
      setIsLoadingWordBooks(false)
    }
  }

  useEffect(() => {
    void loadWordBooks()
  }, [])

  const closeCreateWordBookModal = () => {
    setIsCreateWordBookModalOpen(false)
    setWordBookDraft(createInitialWordBookDraft())
  }

  const closeEditWordBookModal = () => {
    setIsEditWordBookModalOpen(false)
    setEditingWordBookId(null)
    setWordBookDraft(createInitialWordBookDraft())
  }

  const handleCreateWordBook = async () => {
    if (wordBooks.length >= MAX_WORD_BOOKS) {
      toast.error('每个用户最多创建 10 个单词本')
      return
    }

    const name = wordBookDraft.name.trim()
    if (!name) {
      toast.error('请输入单词本名称')
      return
    }

    try {
      await createWordBook({
        name,
        description: wordBookDraft.description?.trim(),
      })
      closeCreateWordBookModal()
      await loadWordBooks()
    } catch (error) {
      console.error('创建单词本失败:', error)
    }
  }

  const handleOpenEditWordBookModal = (wordBookId: string) => {
    const targetWordBook = wordBooks.find(wordBook => wordBook.id === wordBookId)
    if (!targetWordBook) {
      toast.error('未找到要编辑的单词本')
      return
    }

    setEditingWordBookId(wordBookId)
    setWordBookDraft(createWordBookDraft(targetWordBook))
    setIsEditWordBookModalOpen(true)
  }

  const handleUpdateWordBook = async () => {
    if (!editingWordBookId) return

    const name = wordBookDraft.name.trim()
    if (!name) {
      toast.error('请输入单词本名称')
      return
    }

    try {
      await updateWordBook({
        wordBookId: editingWordBookId,
        name,
        description: wordBookDraft.description?.trim() || null,
      })
      closeEditWordBookModal()
      await loadWordBooks()
      toast.success('单词本更新成功')
    } catch (error) {
      console.error('更新单词本失败:', error)
    }
  }

  const handleUpdateDefaultWordBook = async (wordBookId: string) => {
    try {
      await updateDefaultWordBook({ wordBookId })
      setWordBooks(prevWordBooks =>
        prevWordBooks.map(wordBook => ({
          ...wordBook,
          isDefault: wordBook.id === wordBookId,
        }))
      )
      toast.success('已设置默认单词本')
    } catch (error) {
      console.error('设置默认单词本失败:', error)
    }
  }

  const handleOpenDeleteWordBookModal = (wordBookId: string) => {
    const targetWordBook = wordBooks.find(wordBook => wordBook.id === wordBookId)
    if (!targetWordBook) {
      toast.error('未找到要删除的单词本')
      return
    }
    // 默认单词本在入口处直接拦截，避免进入二次确认弹窗后才提示。
    if (targetWordBook.isDefault) {
      toast.error('默认单词本不可删除')
      return
    }
    setDeletingWordBook(targetWordBook)
  }

  const handleDeleteWordBook = async () => {
    if (!deletingWordBook) return
    if (deletingWordBook.isDefault) {
      toast.error('默认单词本不可删除')
      return
    }

    try {
      await deleteWordBook({ wordBookId: deletingWordBook.id })
      setDeletingWordBook(null)
      await loadWordBooks()
      toast.success('单词本删除成功')
    } catch (error) {
      console.error('删除单词本失败:', error)
    }
  }

  useEffect(() => {
    const isAnyWordBookModalOpen =
      isCreateWordBookModalOpen || isEditWordBookModalOpen || Boolean(deletingWordBook)
    if (!isAnyWordBookModalOpen) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      if (deletingWordBook) {
        setDeletingWordBook(null)
        return
      }
      if (isEditWordBookModalOpen) {
        closeEditWordBookModal()
        return
      }
      closeCreateWordBookModal()
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [deletingWordBook, isCreateWordBookModalOpen, isEditWordBookModalOpen])

  return (
    <>
      <WordBookLibraryView
        wordBooks={wordBooks}
        isLoadingWordBooks={isLoadingWordBooks}
        onOpenWordBook={(wordBookId) => navigate(`/word-books/${wordBookId}`)}
        onOpenCreateWordBookModal={() => setIsCreateWordBookModalOpen(true)}
        onUpdateDefaultWordBook={handleUpdateDefaultWordBook}
        onOpenEditWordBookModal={handleOpenEditWordBookModal}
        onOpenDeleteWordBookModal={handleOpenDeleteWordBookModal}
      />

      <WordBookFormModal
        isOpen={isCreateWordBookModalOpen}
        mode="create"
        wordBookDraft={wordBookDraft}
        onWordBookDraftChange={setWordBookDraft}
        onClose={closeCreateWordBookModal}
        onSubmit={handleCreateWordBook}
      />

      <WordBookFormModal
        isOpen={isEditWordBookModalOpen}
        mode="edit"
        wordBookDraft={wordBookDraft}
        onWordBookDraftChange={setWordBookDraft}
        onClose={closeEditWordBookModal}
        onSubmit={handleUpdateWordBook}
      />

      <WordBookDeleteModal
        deletingWordBook={deletingWordBook}
        onClose={() => setDeletingWordBook(null)}
        onDeleteWordBook={handleDeleteWordBook}
      />
    </>
  )
}
