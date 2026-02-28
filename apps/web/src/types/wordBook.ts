/**
 * 单词本实体。
 */
export interface WordBook {
  id: string
  name: string
  description: string | null
  isDefault: boolean
  totalCount: number
}
