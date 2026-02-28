import { useCallback, useRef, useState } from 'react'
import { formatTime } from '@/lib/utils'

interface ProgressBarProps {
  progress: number
  duration: number
  currentTime: number
  onSeek: (time: number) => void
}

/**
 * 音频进度条
 * 支持点击和拖拽定位播放时间
 */
export default function ProgressBar({ progress, duration, currentTime, onSeek }: ProgressBarProps) {
  const progressRef = useRef<HTMLDivElement>(null)
  const [isDragging, setIsDragging] = useState(false)

  /** 根据指针横坐标计算目标时间并回调 */
  const seekTo = useCallback((clientX: number) => {
    if (!progressRef.current) return

    const rect = progressRef.current.getBoundingClientRect()
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width))
    onSeek(ratio * duration)
  }, [duration, onSeek])

  const handlePointerDown = (e: React.PointerEvent) => {
    setIsDragging(true)
    seekTo(e.clientX)
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging) return
    seekTo(e.clientX)
  }

  const handlePointerUp = () => {
    setIsDragging(false)
  }

  return (
    <div className="flex items-center gap-2.5">
      <span className="text-xs text-stone tabular-nums w-8 text-right shrink-0">
        {formatTime(currentTime)}
      </span>

      <div
        ref={progressRef}
        className="flex-1 h-1.5 bg-charcoal/10 rounded-full cursor-pointer relative touch-none group"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
      >
        <div
          className="absolute inset-y-0 left-0 bg-accent rounded-full"
          style={{ width: `${progress}%` }}
        />
        <div
          className="absolute top-1/2 -translate-y-1/2 w-3 h-3 bg-accent rounded-full shadow-sm opacity-0 group-hover:opacity-100 transition-opacity -ml-1.5"
          style={{ left: `${progress}%` }}
        />
      </div>

      <span className="text-xs text-stone tabular-nums w-8 shrink-0">
        {formatTime(duration)}
      </span>
    </div>
  )
}
