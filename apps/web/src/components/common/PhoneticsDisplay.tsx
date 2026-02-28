import { ChevronDown, Volume2 } from 'lucide-react'
import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'
import { activateExclusivePlayback, releaseExclusivePlayback } from '@/lib/audio/exclusivePlaybackManager'

/**
 * 音标展示组件：支持美/英音切换、点击发音与播放态反馈。
 */
interface PhoneticsDisplayProps {
  usPhonetic?: string
  ukPhonetic?: string
  usAudioUrl?: string
  ukAudioUrl?: string
  className?: string
}

type PronunciationKey = 'uk' | 'us'

interface PronunciationOption {
  key: PronunciationKey
  label: string
  symbol: string
  audioUrl: string
}

export default function PhoneticsDisplay({
  usPhonetic,
  ukPhonetic,
  usAudioUrl,
  ukAudioUrl,
  className,
}: PhoneticsDisplayProps) {
  const options = useMemo(
    () =>
      [
        usPhonetic ? { key: 'us' as const, label: '美', symbol: usPhonetic, audioUrl: usAudioUrl ?? '' } : null,
        ukPhonetic ? { key: 'uk' as const, label: '英', symbol: ukPhonetic, audioUrl: ukAudioUrl ?? '' } : null,
      ].filter((item): item is PronunciationOption => Boolean(item)),
    [usPhonetic, ukPhonetic, usAudioUrl, ukAudioUrl],
  )

  const audioRef = useRef<HTMLAudioElement | null>(null)
  const playbackOwnerId = useId()
  const [active, setActive] = useState<PronunciationKey | null>(null)
  const [playing, setPlaying] = useState<PronunciationKey | null>(null)

  const stopPlayback = useCallback(() => {
    const currentAudio = audioRef.current
    if (!currentAudio) {
      setPlaying(null)
      return
    }

    currentAudio.pause()
    currentAudio.currentTime = 0
    currentAudio.onended = null
    currentAudio.onerror = null
    audioRef.current = null
    setPlaying(null)
  }, [])

  // 选项变化时初始化激活项，保证始终有可展示音标。
  useEffect(() => {
    if (options.length === 0) {
      setActive(null)
      return
    }
    if (!active || !options.some((option) => option.key === active)) {
      setActive(options[0].key)
    }
  }, [active, options])

  useEffect(() => {
    return () => {
      stopPlayback()
      releaseExclusivePlayback(playbackOwnerId)
    }
  }, [playbackOwnerId, stopPlayback])

  const activeOption = options.find((option) => option.key === active)

  const handleSwitch = () => {
    if (options.length <= 1) return
    setActive((currentActive) => {
      const currentIndex = options.findIndex((option) => option.key === currentActive)
      return options[(currentIndex + 1) % options.length].key
    })
  }

  const handlePlay = () => {
    if (!activeOption?.audioUrl) return

    activateExclusivePlayback(playbackOwnerId, stopPlayback)
    stopPlayback()

    const audio = new Audio(activeOption.audioUrl)
    audioRef.current = audio
    setPlaying(activeOption.key)

    const cleanupPlayback = () => {
      if (audioRef.current === audio) {
        audioRef.current = null
      }
      setPlaying(null)
      releaseExclusivePlayback(playbackOwnerId)
    }

    audio.onended = cleanupPlayback
    audio.onerror = cleanupPlayback
    void audio.play().catch((error) => {
      console.warn('音标播放失败:', error)
      cleanupPlayback()
    })
  }

  if (!activeOption) return null

  return (
    <div className={`flex items-center gap-3 ${className ?? ''}`}>
      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation()
          handleSwitch()
        }}
        disabled={options.length <= 1}
        aria-label={`切换发音，当前${activeOption.label}音`}
        className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium text-stone bg-stone/10 transition-colors disabled:cursor-default enabled:hover:bg-stone/20 enabled:cursor-pointer"
      >
        <span>{activeOption.label}</span>
        {options.length > 1 && <ChevronDown className="h-3 w-3" />}
      </button>

      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation()
          handlePlay()
        }}
        disabled={!activeOption.audioUrl}
        aria-label={`播放${activeOption.label}式发音`}
        className="inline-flex items-center gap-2 group disabled:cursor-default enabled:cursor-pointer"
      >
        <span className="font-serif text-xl text-charcoal md:text-lg group-enabled:group-hover:text-stone transition-colors">
          /{activeOption.symbol}/
        </span>
        {playing === activeOption.key ? (
          <span className="flex gap-px items-end h-3.5">
            <span className="w-0.5 bg-accent rounded-full animate-[phonetic-bar_0.6s_ease-in-out_infinite]" style={{ height: '60%' }} />
            <span className="w-0.5 bg-accent rounded-full animate-[phonetic-bar_0.6s_ease-in-out_0.15s_infinite]" style={{ height: '100%' }} />
            <span className="w-0.5 bg-accent rounded-full animate-[phonetic-bar_0.6s_ease-in-out_0.3s_infinite]" style={{ height: '40%' }} />
          </span>
        ) : (
          <Volume2 className="h-3.5 w-3.5 text-stone/50 group-enabled:group-hover:text-stone transition-colors" />
        )}
      </button>
    </div>
  )
}
