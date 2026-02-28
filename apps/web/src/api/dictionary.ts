import request from './request'
import type { DictionaryEntry } from '@/types'

/**
 * 查询词典。
 */
export const queryDictionary = async (query: string): Promise<DictionaryEntry> => {
  return await request.get<DictionaryEntry, DictionaryEntry>('/dict/query', { params: { q: query } })
}
