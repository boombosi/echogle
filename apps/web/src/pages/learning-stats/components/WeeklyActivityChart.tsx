import { useEffect, useState } from 'react'
import { Calendar } from 'lucide-react'
import type { LearningStatsDaily } from '@/types'

interface WeeklyActivityChartProps {
  recent7Days: LearningStatsDaily[]
  recent7DaysTotalMinutes: number
}

const BAR_MAX_HEIGHT = 160

/**
 * 最近7天学习活动柱状图。
 */
export default function WeeklyActivityChart({ recent7Days, recent7DaysTotalMinutes }: WeeklyActivityChartProps) {
  const [animated, setAnimated] = useState(false)

  useEffect(() => {
    const timer = window.setTimeout(() => setAnimated(true), 100)
    return () => window.clearTimeout(timer)
  }, [])

  const maxValue = Math.max(...recent7Days.map((item) => item.learningMinutes), 1)

  return (
    <section className="bg-white p-8 rounded-2xl border border-stone/10 shadow-sm animate-fade-in-up delay-100">
      <div className="flex justify-between items-center mb-8">
        <h3 className="text-lg font-semibold text-charcoal flex items-center gap-2">
          <Calendar size={20} className="text-stone" />
          最近7天学习节奏
        </h3>
        <span className="text-xs font-medium text-stone bg-sand/30 px-3 py-1 rounded-full uppercase tracking-wide">
          Daily Activity
        </span>
      </div>

      <div className="h-48 flex items-end justify-between gap-4 px-2">
        {recent7Days.map((dailyStat, index) => {
          const barHeight = (dailyStat.learningMinutes / maxValue) * BAR_MAX_HEIGHT

          return (
            <div key={dailyStat.statDate} className="flex flex-col items-center gap-3 w-full group cursor-pointer">
              <div className="relative w-full flex items-end justify-center h-full">
                <div className="absolute -top-10 opacity-0 group-hover:opacity-100 transition-opacity bg-charcoal text-white text-xs px-2 py-1.5 rounded whitespace-nowrap z-10 pointer-events-none shadow-lg duration-200">
                  {dailyStat.learningMinutes} 分钟
                  <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-charcoal rotate-45" />
                </div>

                <div
                  className={`w-full max-w-[40px] rounded-t-lg transition-all duration-700 ease-out ${
                    dailyStat.isToday ? 'bg-accent' : 'bg-sand hover:bg-accent'
                  }`}
                  style={{
                    height: animated ? `${barHeight}px` : '0px',
                    transitionDelay: `${index * 80}ms`,
                  }}
                />
              </div>
              <span className={`text-xs font-medium ${dailyStat.isToday ? 'text-accent' : 'text-stone'}`}>
                {dailyStat.dayLabel}
              </span>
            </div>
          )
        })}
      </div>

      <p className="text-center text-sm text-stone mt-6">
        最近7天共学习 <span className="font-semibold text-charcoal">{recent7DaysTotalMinutes}</span> 分钟
      </p>
    </section>
  )
}
