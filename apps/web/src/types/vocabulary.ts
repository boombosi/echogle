/**
 * 词条类型：单词或短语。
 */
export type LexicalItemType = 'word' | 'phrase'

/**
 * 词典释义。
 */
export interface Sense {
  /**
   * 词性。短语场景通常为空。
   */
  pos?: string

  /**
   * 中文释义。
   */
  trs: string
}

/**
 * 单词词形变化。
 */
export interface WordForm {
  name: string
  value: string
}

/**
 * 单个音标与发音信息。
 */
export interface Phonetic {
  symbol?: string
  audioUrl?: string
}

/**
 * 英美音标集合。
 */
export interface DictionaryPhonetics {
  uk?: Phonetic
  us?: Phonetic
}

/**
 * 词典查询结果。
 */
export interface DictionaryEntry {
  query: string
  itemType: LexicalItemType
  hasResult: boolean
  phonetics?: DictionaryPhonetics
  senses: Sense[]
  wordForms: WordForm[]
}

/**
 * 单词本词条。
 */
export interface UserVocabulary {
  id: string
  text: string
  itemType: LexicalItemType
  ukPhonetic?: string
  usPhonetic?: string
  ukAudioUrl?: string
  usAudioUrl?: string
  senses: Sense[]
  isMastered: boolean
  note?: string
}
