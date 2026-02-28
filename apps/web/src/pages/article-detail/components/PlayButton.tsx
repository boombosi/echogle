import { Pause, Play } from 'lucide-react'

interface PlayButtonProps {
  playing: boolean
  disabled: boolean
  onClick: () => void
}

/**
 * 音频播放按钮
 * 根据播放状态切换图标与视觉样式
 */
export default function PlayButton({ playing, disabled, onClick }: PlayButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`shrink-0 w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
        !disabled
          ? playing
            ? 'bg-accent text-white'
            : 'bg-charcoal/5 text-charcoal hover:bg-charcoal/10'
          : 'bg-charcoal/5 text-stone/40 cursor-not-allowed'
      }`}
      title={disabled ? '音频即将上线' : playing ? '暂停' : '播放'}
      aria-label={disabled ? '音频即将上线' : playing ? '暂停' : '播放'}
    >
      {playing ? (
        <Pause className="w-5 h-5" />
      ) : (
        <Play className="w-5 h-5" />
      )}
    </button>
  )
}
