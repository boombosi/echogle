import type { DictionaryPhonetics, LexicalItemType, WordForm, Sense } from './vocabulary'

/**
 * 音频时间轴片段。
 */
export interface AudioTimestamp {
  start: number
  end: number
  text: string
}

/**
 * 悬浮卡片中的词典扩展数据。
 */
export interface LexicalDictionary {
  phonetics?: DictionaryPhonetics
  senses?: Sense[]
  wordForms?: WordForm[]
}

/**
 * 文章高亮词条。
 */
export interface LexicalItem {
  id: string
  itemType: LexicalItemType
  term: string
  pos?: string
  trs: string
  dictionary?: LexicalDictionary
}

/**
 * 段落语法讲解。
 */
export interface Grammar {
  title: string
  quote: string
  explanation: string
}

/**
 * 段落 metadata。
 */
export interface Metadata {
  lexicalItems: LexicalItem[]
  grammar: Grammar[]
}

/**
 * 文章段落。
 */
export interface Paragraph {
  id: string
  englishText: string
  chineseText: string
  audioUrl: string | null
  sectionTitle: string | null
  metadata: Metadata | null
  audioTimestamps: AudioTimestamp[] | null
}

/**
 * 文章详情。
 */
export interface Article {
  id: string | number
  title: string
  author: string | null
  description: string
  categoryCode: string
  difficultyCode: string
  readTimeMinutes: number
    sourceUrl: string | null
  paragraphs: Paragraph[]
}

/**
 * 文章分类。
 */
export interface ArticleCategory {
  code: string
  name: string
}

/**
 * 难度等级。
 */
export interface ArticleDifficulty {
  code: string
  name: string
}

/**
 * 首页文章卡片。
 */
export interface ArticleCardItem {
  id: string
  title: string
  categoryCode: string
  difficultyCode: string
  difficultyLabel: string
  readTime: string
  description: string
  readProgress?: number
  lastReadTime?: string
  isFavorite?: boolean
}
