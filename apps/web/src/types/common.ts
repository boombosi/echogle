export interface DifficultyOption {
  value: string
  label: string
}

export interface ApiResponse<T> {
  code: number
  message: string
  data?: T
}

/**
 * 通用分页查询参数。
 */
export interface BasePageQuery {
  page: number
  pageSize?: number
}

/**
 * 通用分页结果。
 */
export interface PageResult<T> {
  current: number
  size: number
  total: number
  data: T[]
}
