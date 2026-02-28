import request from './request'
import type {
  Article,
  ArticleCardItem,
  ArticleCategory,
  ArticleDifficulty,
  AudioTimestamp,
  BasePageQuery,
  PageResult,
  Paragraph,
} from '@/types'

/**
 * 文章分页查询参数。
 */
export interface GetArticleListRequest extends BasePageQuery {
  categoryCode: string
  difficultyCode: string
  isFavorite: boolean | null
}

/**
 * 阅读进度上报参数。
 */
export interface UpdateArticleProgressRequest {
  progress: number
  lastReadTime: string
}

export type ArticleListItem = ArticleCardItem
export type ArticleDetail = Article

type TimestampCandidate = {
  start?: unknown
  end?: unknown
  text?: unknown
}

const isRecord = (value: unknown): value is Record<string, unknown> => {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/**
 * 将后端返回的字符串/数组时间轴统一归一化为前端数组，避免异常数据导致页面崩溃。
 */
const normalizeAudioTimestamps = (value: unknown): AudioTimestamp[] | null => {
  let parsed: unknown = value

  if (typeof value === 'string') {
    const raw = value.trim()
    if (raw === '') {
      return null
    }
    try {
      parsed = JSON.parse(raw) as unknown
    } catch {
      return null
    }
  }

  if (!Array.isArray(parsed)) {
    return null
  }

  const normalized = parsed.reduce<AudioTimestamp[]>((acc, item) => {
    if (!isRecord(item)) return acc
    const candidate = item as TimestampCandidate
    if (typeof candidate.start !== 'number' || !Number.isFinite(candidate.start)) return acc
    if (typeof candidate.end !== 'number' || !Number.isFinite(candidate.end)) return acc
    if (candidate.end <= candidate.start) return acc
    if (typeof candidate.text !== 'string' || candidate.text.trim() === '') return acc
    acc.push({
      start: candidate.start,
      end: candidate.end,
      text: candidate.text,
    })
    return acc
  }, [])

  return normalized.length > 0 ? normalized : null
}

const normalizeParagraph = (paragraph: Paragraph): Paragraph => {
  return {
    ...paragraph,
    audioTimestamps: normalizeAudioTimestamps(paragraph.audioTimestamps),
  }
}

const normalizeArticleDetail = (detail: ArticleDetail): ArticleDetail => {
  return {
    ...detail,
    paragraphs: Array.isArray(detail.paragraphs)
      ? detail.paragraphs.map(normalizeParagraph)
      : [],
  }
}

export const getCategoryList = async (): Promise<ArticleCategory[]> => {
  return await request.get('/articles/categories')
}

export const getDifficultyList = async (): Promise<ArticleDifficulty[]> => {
  return await request.get('/articles/difficulties')
}

export const getArticleList = async (params: GetArticleListRequest): Promise<PageResult<ArticleListItem>> => {
  return await request.post('/articles/page', params)
}

export const favoriteArticle = async (articleId: string): Promise<void> => {
  return await request.post(`/articles/${articleId}/favorite`)
}

export const unfavoriteArticle = async (articleId: string): Promise<void> => {
  return await request.post(`/articles/${articleId}/unfavorite`)
}

export const getArticleDetail = async (articleId: string): Promise<ArticleDetail> => {
  const detail = await request.get(`/articles/${articleId}`) as ArticleDetail
  return normalizeArticleDetail(detail)
}

export const updateArticleProgress = async (
  articleId: string,
  params: UpdateArticleProgressRequest,
): Promise<void> => {
  return await request.post(`/articles/${articleId}/progress`, params)
}
