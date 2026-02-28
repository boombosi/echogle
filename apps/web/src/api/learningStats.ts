import request from '@/api/request'
import type { LearningStatsOverview } from '@/types'

export type LearningSourceType = 'article' | 'wordbook'

/**
 * 学习时长上报参数。
 */
export interface ReportLearningEventRequest {
  sourceType: LearningSourceType
  durationSeconds: number
}

/**
 * 获取学习数据总览。
 */
export const getLearningStatsOverview = async (): Promise<LearningStatsOverview> => {
  return await request.get('/learning-stats/overview')
}

/**
 * 上报学习时长事件。
 */
export const reportLearningEvent = async (params: ReportLearningEventRequest): Promise<void> => {
  return await request.post('/learning-stats/events/report', params)
}
