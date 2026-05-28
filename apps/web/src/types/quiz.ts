/** 单道选择题 */
export interface QuizQuestion {
  id: string
  question: string
  options: [string, string, string, string]
  correctIndex: number
  explanation: string
}

/** 一篇文章的测验数据 */
export interface ArticleQuiz {
  articleId: string
  questions: QuizQuestion[]
}

/** 用户作答记录 */
export interface QuizAnswer {
  questionId: string
  selectedIndex: number | null
}

/** 测验布局模式 */
export type QuizLayout = 'bottom' | 'side'
