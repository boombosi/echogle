import request from '@/api/request'
import type {BasePageQuery, PageResult, UserVocabulary, WordBook, Sense} from '@/types'

export type MasteryStatus = 'mastered' | 'unmastered'

/**
 * 新建单词本参数。
 */
export interface CreateWordBookRequest {
  name: string
  description?: string
}

/**
 * 更新单词本参数。
 */
export interface UpdateWordBookRequest {
  wordBookId: string
  name: string
  description?: string | null
}

/**
 * 设置默认单词本参数。
 */
export interface UpdateDefaultWordBookRequest {
  wordBookId: string
}

/**
 * 删除单词本参数。
 */
export interface DeleteWordBookRequest {
  wordBookId: string
}

/**
 * 查询单词本词条分页参数。
 */
export interface GetWordBookWordsRequest extends BasePageQuery {
  wordBookId: string
  masteryStatus: MasteryStatus
}

/**
 * 检查单词是否在指定单词本中
 */
export interface CheckWordInBookRequest {
  wordBookId: string
  term: string
}
/**
 * 更新词条掌握状态参数。
 */
export interface UpdateWordMasterTypeRequest {
  wordBookId: string
  vocabularyId: string
  masteryStatus: MasteryStatus
}
export interface AddWordRequest{
    /**
     * 添加到的单词本id
     */
    wordBookId:string
    /**
     * 单词/短语
     */
    term:string
    itemType:number
    usPhonetic:string
    ukPhonetic:string
    usAudioUrl:string
    ukAudioUrl:string
    /**
     * 词典释义，可为空数组。
     */
    senses:Sense[]
    /**
     * 上下文词性（词典缺失时兜底）。
     */
    contextPos?: string
    /**
     * 上下文释义（词典缺失时兜底）。
     */
    contextTrs?: string
    note:string | null
}
export interface UpdateWordNoteRequest{
    id:string
    wordBookId:string
    note:string | null
}
/**
 * 删除词条参数。
 */
export interface DeleteVocabularyEntryFromWordBookRequest {
  wordBookId: string
  vocabularyId: string
}

export const getWordBookList = async (): Promise<WordBook[]> => {
  return await request.get('/word-books/list')
}

export const createWordBook = async (params: CreateWordBookRequest): Promise<void> => {
  return await request.post('/word-books/add', params)
}

export const updateDefaultWordBook = async (params: UpdateDefaultWordBookRequest): Promise<void> => {
  return await request.post('/word-books/default', params)
}

export const updateWordBook = async (params: UpdateWordBookRequest): Promise<void> => {
  return await request.post('/word-books/update', params)
}

export const deleteWordBook = async (params: DeleteWordBookRequest): Promise<void> => {
  return await request.post('/word-books/delete', params)
}
export const checkWordInBook = async (params: CheckWordInBookRequest): Promise<UserVocabulary | null> => {
  return await request.post('/word-books/words/check', params)
}

export const addWord = async (params: AddWordRequest): Promise<void> => {
  return await request.post('/word-books/words/add', params)
}

export const updateWordNote = async (params: UpdateWordNoteRequest): Promise<void> => {
  return await request.post('/word-books/words/note/update', params)
}
export const getWordBookWords = async (params: GetWordBookWordsRequest): Promise<PageResult<UserVocabulary>> => {
  const { wordBookId, ...body } = params
  return await request.post(`/word-books/${wordBookId}/words/page`, body)
}

export const updateWordMasterType = async (params: UpdateWordMasterTypeRequest): Promise<void> => {
  const { wordBookId, ...body } = params
  return await request.post(`/word-books/${wordBookId}/words/master`, body)
}

export const deleteVocabularyEntryFromWordBook = async (
  params: DeleteVocabularyEntryFromWordBookRequest,
): Promise<void> => {
  const { wordBookId, ...body } = params
  return await request.post(`/word-books/${wordBookId}/words/delete`, body)
}
