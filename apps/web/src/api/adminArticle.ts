import request from './request'

export interface AdminLexicalItem {
  id?: string
  itemType: string
  term: string
  pos?: string
  trs: string
}

export interface AdminGrammar {
  title: string
  quote: string
  explanation: string
}

export interface AdminMetadata {
  lexicalItems?: AdminLexicalItem[]
  grammar?: AdminGrammar[]
}

export interface AdminParagraphImportItem {
  englishText: string
  chineseText: string
  audioUrl?: string
  sectionTitle?: string
  metadata?: AdminMetadata
}

export interface AdminArticleParagraphImportRequest {
  articleId: string
  paragraphs: AdminParagraphImportItem[]
}

export interface AdminArticleParagraphImportResponse {
  articleId: string
  insertedCount: number
}

export interface AdminAudioTimestampItem {
  start: number
  end: number
  text: string
}

export interface AdminParagraphAudioTimestampImportItem {
  sortOrder: number
  audioTimestamps: AdminAudioTimestampItem[]
}

export interface AdminArticleAudioTimestampImportRequest {
  articleId: string
  paragraphTimestamps: AdminParagraphAudioTimestampImportItem[]
}

export interface AdminAudioTimestampImportWarning {
  sortOrder: number
  type: string
  message: string
}

export interface AdminArticleAudioTimestampImportResponse {
  articleId: string
  updatedCount: number
  correctedParagraphCount?: number
  correctedSegmentCount?: number
  warnings?: AdminAudioTimestampImportWarning[]
}

/**
 * 管理员导入文章段落。
 */
export const importArticleParagraphs = async (
  params: AdminArticleParagraphImportRequest,
): Promise<AdminArticleParagraphImportResponse> => {
  return await request.post('/admin/articles/paragraphs/import', params)
}

/**
 * 管理员导入段落音频时间轴。
 */
export const importArticleParagraphAudioTimestamps = async (
  params: AdminArticleAudioTimestampImportRequest,
): Promise<AdminArticleAudioTimestampImportResponse> => {
  return await request.post('/admin/articles/paragraphs/audio-timestamps/import', params)
}

/**
 * 管理员全量导入段落音频时间轴（严格模式）。
 */
export const importArticleParagraphAudioTimestampsFull = async (
  params: AdminArticleAudioTimestampImportRequest,
): Promise<AdminArticleAudioTimestampImportResponse> => {
  return await request.post('/admin/articles/paragraphs/audio-timestamps/full-import', params)
}
