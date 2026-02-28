import { useCallback, useEffect, useRef } from 'react'
import { reportLearningEvent, type LearningSourceType } from '@/api/learningStats'

const TICK_INTERVAL_MS = 1000
const HEARTBEAT_SECONDS = 30

interface UseLearningDurationReporterOptions {
  sourceType: LearningSourceType
  enabled?: boolean
}

/**
 * 页面停留学习时长上报：
 * 1. 可见状态下按秒累计
 * 2. 每30秒心跳上报
 * 3. 页面隐藏/卸载时立即上报
 */
export default function useLearningDurationReporter({
  sourceType,
  enabled = true,
}: UseLearningDurationReporterOptions) {
  const accumulatedSecondsRef = useRef(0)
  const isReportingRef = useRef(false)

  const flushDuration = useCallback(async () => {
    if (!enabled || isReportingRef.current) {
      return
    }
    const durationSeconds = Math.floor(accumulatedSecondsRef.current)
    if (durationSeconds < 1) {
      return
    }

    accumulatedSecondsRef.current = 0
    isReportingRef.current = true
    try {
      await reportLearningEvent({
        sourceType,
        durationSeconds,
      })
    } catch (error) {
      // 按方案约定：失败批次直接丢弃，不做重试队列。
      console.warn('学习时长上报失败:', error)
    } finally {
      isReportingRef.current = false
    }
  }, [enabled, sourceType])

  useEffect(() => {
    if (!enabled) {
      accumulatedSecondsRef.current = 0
      return
    }

    const timer = window.setInterval(() => {
      if (document.visibilityState !== 'visible') {
        return
      }
      accumulatedSecondsRef.current += 1
      if (accumulatedSecondsRef.current >= HEARTBEAT_SECONDS) {
        void flushDuration()
      }
    }, TICK_INTERVAL_MS)

    return () => {
      window.clearInterval(timer)
    }
  }, [enabled, flushDuration])

  useEffect(() => {
    if (!enabled) {
      return
    }

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        void flushDuration()
      }
    }

    const handlePageHide = () => {
      void flushDuration()
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)
    window.addEventListener('pagehide', handlePageHide)

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      window.removeEventListener('pagehide', handlePageHide)
      void flushDuration()
    }
  }, [enabled, flushDuration])
}
