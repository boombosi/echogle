import { createContext, useCallback, useContext, useState, type ReactNode } from 'react'
import type { ArticleCategory, ArticleDifficulty } from '@/types'

interface DictContextType {
  categories: ArticleCategory[]
  difficulties: ArticleDifficulty[]
  setDictData: (payload: {
    categories: ArticleCategory[]
    difficulties: ArticleDifficulty[]
  }) => void
}

const DictContext = createContext<DictContextType | null>(null)

export function DictProvider({ children }: { children: ReactNode }) {
  const [categories, setCategories] = useState<ArticleCategory[]>([])
  const [difficulties, setDifficulties] = useState<ArticleDifficulty[]>([])

  /**
   * 统一写入分类与难度，避免页面分散写入导致状态不一致。
   */
  const setDictData = useCallback((payload: {
    categories: ArticleCategory[]
    difficulties: ArticleDifficulty[]
  }) => {
    setCategories(payload.categories)
    setDifficulties(payload.difficulties)
  }, [])

  return (
    <DictContext.Provider value={{ categories, difficulties, setDictData }}>
      {children}
    </DictContext.Provider>
  )
}

export function useDict() {
  const context = useContext(DictContext)
  if (!context) throw new Error('useDict must be used within DictProvider')
  return context
}
