/**
 * 学习数据-每日统计项。
 */
export interface LearningStatsDaily {
  statDate: string
  dayLabel: string
  learningMinutes: number
  isToday: boolean
}

/**
 * 学习数据总览。
 */
export interface LearningStatsOverview {
  totalLearningMinutes: number
  totalMasteredWords: number
  totalCompletedArticles: number
  recent7DaysTotalMinutes: number
  recent7Days: LearningStatsDaily[]
}
