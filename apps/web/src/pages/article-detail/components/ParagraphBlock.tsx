import { useCallback, useEffect, useId, useMemo, useRef, useState, type MouseEvent, type ReactNode } from 'react'
import TranslationToggle from '@/components/common/TranslationToggle'
import { activateExclusivePlayback, releaseExclusivePlayback } from '@/lib/audio/exclusivePlaybackManager'
import type { AudioTimestamp, LexicalItem, Paragraph } from '@/types'
import { parseLxTaggedText, type LxParsedNode } from '../utils/lxParser'
import { alignTimestampSegmentsToPlainText, type TimestampSegmentRange } from '../utils/timestampTextAlign'
import PlayButton from './PlayButton'
import ProgressBar from './ProgressBar'

interface ParagraphBlockProps {
  paragraph: Paragraph
  isTranslationOpen: boolean
  onToggleTranslation: () => void
  activeAnnotation: LexicalItem | null
  onAnnotationClick: (annotation: LexicalItem, rect: DOMRect) => void
}

function isSameAnnotation(activeAnnotation: LexicalItem | null, targetAnnotation: LexicalItem): boolean {
  if (!activeAnnotation) return false
  return activeAnnotation.id === targetAnnotation.id && activeAnnotation.itemType === targetAnnotation.itemType
}

function appendTextNode(nodes: LxParsedNode[], text: string) {
  if (!text) return

  const lastNode = nodes[nodes.length - 1]
  if (lastNode?.type === 'text') {
    lastNode.text += text
    return
  }

  nodes.push({ type: 'text', text })
}

function sliceNodesByPlainRange(nodes: LxParsedNode[], rangeStart: number, rangeEnd: number): LxParsedNode[] {
  if (rangeStart >= rangeEnd) return []

  const sliced: LxParsedNode[] = []
  let plainOffset = 0

  nodes.forEach((node) => {
    const nodeText = node.text
    if (!nodeText) return

    const nodeStart = plainOffset
    const nodeEnd = plainOffset + nodeText.length
    plainOffset = nodeEnd

    if (nodeEnd <= rangeStart || nodeStart >= rangeEnd) return

    const overlapStart = Math.max(rangeStart, nodeStart)
    const overlapEnd = Math.min(rangeEnd, nodeEnd)
    const localStart = overlapStart - nodeStart
    const localEnd = overlapEnd - nodeStart
    const overlapText = nodeText.slice(localStart, localEnd)
    if (!overlapText) return

    if (node.type === 'lx') {
      const isFullyCovered = overlapStart === nodeStart && overlapEnd === nodeEnd
      if (isFullyCovered) {
        sliced.push(node)
      } else {
        appendTextNode(sliced, overlapText)
      }
      return
    }

    appendTextNode(sliced, overlapText)
  })

  return sliced
}

/**
 * 文章段落：音频播放 + 词条点击 + 翻译展开。
 */
export default function ParagraphBlock({
  paragraph,
  isTranslationOpen,
  onToggleTranslation,
  activeAnnotation,
  onAnnotationClick,
}: ParagraphBlockProps) {
  const audioRef = useRef<HTMLAudioElement>(null)
  const shouldAutoPlayRef = useRef(false)
  const paragraphAudioOwnerId = useId()
  const [currentTime, setCurrentTime] = useState(-1)
  const [isPlaying, setIsPlaying] = useState(false)
  const [duration, setDuration] = useState(0)
  const [isAudioMounted, setIsAudioMounted] = useState(false)

  const hasAudio = Boolean(paragraph.audioUrl)
  const timestamps = Array.isArray(paragraph.audioTimestamps) ? paragraph.audioTimestamps : []
  const hasTimestamps = timestamps.length > 0
  const annotations = paragraph.metadata?.lexicalItems ?? []
  const grammarItems = paragraph.metadata?.grammar ?? []

  const parsedEnglish = useMemo(
    () => parseLxTaggedText(paragraph.englishText ?? ''),
    [paragraph.englishText],
  )

  const annotationLookup = useMemo(() => {
    const byId = new Map<string, LexicalItem>()
    annotations.forEach((annotation) => {
      const annotationId = annotation.id?.trim()
      if (!annotationId) return
      if (byId.has(annotationId)) return
      byId.set(annotationId, annotation)
    })
    return byId
  }, [annotations])

  const resolvedHighlightLookup = useMemo(() => {
    const byId = new Map<string, LexicalItem>()
    if (!parsedEnglish.valid) return byId

    parsedEnglish.nodes.forEach((node) => {
      if (node.type !== 'lx') return
      const annotation = annotationLookup.get(node.id)
      if (!annotation) return
      if (annotation.term !== node.text) return
      byId.set(node.id, annotation)
    })

    return byId
  }, [annotationLookup, parsedEnglish.nodes, parsedEnglish.valid])

  const alignedTimestampRanges = useMemo(() => {
    if (!hasTimestamps) return null
    const alignResult = alignTimestampSegmentsToPlainText(parsedEnglish.plainText, timestamps)
    return alignResult.matched ? alignResult.ranges : null
  }, [hasTimestamps, parsedEnglish.plainText, timestamps])

  const stopAudioPlayback = useCallback(() => {
    if (!audioRef.current) return
    audioRef.current.pause()
  }, [])

  const playAudio = useCallback(() => {
    if (!audioRef.current) return
    activateExclusivePlayback(paragraphAudioOwnerId, stopAudioPlayback)
    void audioRef.current.play().catch((error) => {
      console.warn('段落音频播放失败:', error)
      setIsPlaying(false)
      releaseExclusivePlayback(paragraphAudioOwnerId)
    })
  }, [paragraphAudioOwnerId, stopAudioPlayback])

  const togglePlay = () => {
    if (!hasAudio) return
    if (isPlaying) {
      stopAudioPlayback()
      releaseExclusivePlayback(paragraphAudioOwnerId)
      return
    }

    if (!isAudioMounted) {
      // 严格按需加载：首次点击播放时再挂载 audio 元素并触发请求。
      shouldAutoPlayRef.current = true
      setIsAudioMounted(true)
      return
    }

    playAudio()
  }

  useEffect(() => {
    if (!isAudioMounted) return
    if (!shouldAutoPlayRef.current) return
    shouldAutoPlayRef.current = false
    playAudio()
  }, [isAudioMounted, playAudio])

  useEffect(() => {
    return () => {
      stopAudioPlayback()
      releaseExclusivePlayback(paragraphAudioOwnerId)
    }
  }, [paragraphAudioOwnerId, stopAudioPlayback])

  const handleSeek = useCallback((time: number) => {
    if (!audioRef.current) return
    audioRef.current.currentTime = time
    setCurrentTime(time)
  }, [])

  const handleAnnotationTap = useCallback((annotation: LexicalItem, event: MouseEvent<HTMLSpanElement>) => {
    event.stopPropagation()
    onAnnotationClick(annotation, event.currentTarget.getBoundingClientRect())
  }, [onAnnotationClick])

  const renderNodes = useCallback((nodes: LxParsedNode[], keyPrefix: string): ReactNode => {
    if (nodes.length === 0) return null

    return nodes.map((node, index) => {
      if (node.type === 'text') return node.text

      const annotation = resolvedHighlightLookup.get(node.id)
      if (!annotation) return node.text

      const isPhrase = annotation.itemType === 'phrase'
      const isActive = isSameAnnotation(activeAnnotation, annotation)
      const className = isPhrase
        ? `cursor-pointer transition-colors duration-200 rounded px-1 -mx-1 ${
          isActive ? 'bg-accent/40' : 'bg-accent/20 hover:bg-accent/30'
        }`
        : `cursor-pointer transition-colors duration-200 border-b-2 ${
          isActive ? 'border-accent' : 'border-accent/30 hover:border-accent'
        }`

      return (
        <span
          key={`${keyPrefix}-ann-${index}`}
          className={className}
          onClick={(event) => handleAnnotationTap(annotation, event)}
        >
          {node.text}
        </span>
      )
    })
  }, [activeAnnotation, handleAnnotationTap, resolvedHighlightLookup])

  const renderWithTimestamps = useCallback((
    segments: AudioTimestamp[],
    time: number,
    alignedRanges: TimestampSegmentRange[] | null,
  ) => {
    let accumulatedOffset = 0
    let alignedCursor = 0

    return segments.map((segment, index) => {
      const isActive = time >= 0 && time >= segment.start && time < segment.end
      const isPast = time >= 0 && time >= segment.end

      const segmentText = segment.text ?? ''
      const fallbackStartOffset = accumulatedOffset
      const fallbackEndOffset = fallbackStartOffset + segmentText.length
      accumulatedOffset = fallbackEndOffset

      const alignedRange = alignedRanges?.[index]
      // 对齐成功时把句间空白并入当前片段，避免渲染时出现空格丢失。
      const segmentStartOffset = alignedRange ? alignedCursor : fallbackStartOffset
      const segmentEndOffset = alignedRange ? alignedRange.end : fallbackEndOffset
      if (alignedRange) {
        alignedCursor = alignedRange.end
      }

      const classes = [
        'transition-colors duration-200',
        isActive ? 'bg-accent/15 text-[#14120F] rounded px-0.5 -mx-0.5' : '',
        isPast ? 'text-[#14120F]' : '',
        !isActive && !isPast ? 'text-charcoal/40' : '',
      ].filter(Boolean).join(' ')

      const slicedNodes = parsedEnglish.valid
        ? sliceNodesByPlainRange(parsedEnglish.nodes, segmentStartOffset, segmentEndOffset)
        : []

      const segmentContent = parsedEnglish.valid
        ? (slicedNodes.length > 0 ? renderNodes(slicedNodes, `timestamp-${index}`) : segmentText)
        : segmentText

      return (
        <span key={index} className={classes}>
          {segmentContent}
        </span>
      )
    })
  }, [parsedEnglish.nodes, parsedEnglish.valid, renderNodes])

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0
  const grammarContent = grammarItems.length > 0 ? (
    <div className="pt-3 border-t border-charcoal/10">
      <p className="text-sm font-semibold text-charcoal mb-3">语法讲解</p>
      <ul className="space-y-3">
        {grammarItems.map((note, index) => {
          const title = note.title?.trim() ?? ''
          const quote = note.quote?.trim() ?? ''
          const explanation = note.explanation?.trim() ?? ''

          // 避免空数据渲染无意义占位，保证每条语法项都包含可见内容。
          if (!title && !quote && !explanation) return null

          return (
            <li
              key={`${title || 'grammar'}-${index}`}
              className="rounded-xl border border-charcoal/10 bg-cream/55 p-3 md:p-4 space-y-2"
            >
              {title && (
                <p className="text-sm md:text-base font-semibold text-charcoal leading-relaxed">
                  {title}
                </p>
              )}

              {/* quote 可能为空，按规则仅在有值时渲染，并弱化为辅助信息层。 */}
              {quote && (
                <blockquote className="border-l-2 border-accent/45 bg-accent/5 rounded-r-md px-3 py-2 text-sm text-charcoal/85 leading-relaxed wrap-anywhere">
                  “{quote}”
                </blockquote>
              )}

              {explanation && (
                <p className="text-sm md:text-base text-charcoal/85 leading-relaxed">
                  {explanation}
                </p>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  ) : null

  const paragraphContent = parsedEnglish.valid
    ? renderNodes(parsedEnglish.nodes, 'paragraph')
    : parsedEnglish.plainText

  const sectionTitle = paragraph.sectionTitle?.trim() ?? ''

  return (
    <>
      {sectionTitle && (
        <div>
          <h2 className="text-lg md:text-xl font-bold font-serif mb-4 text-charcoal">{sectionTitle}</h2>
        </div>
      )}

      <section className="bg-sand rounded-2xl p-5 md:p-8">
        <div className="flex gap-3 items-start">
          {hasAudio && isAudioMounted && (
            <audio
              ref={audioRef}
              src={paragraph.audioUrl ?? undefined}
              preload="none"
              onPlay={() => {
                setIsPlaying(true)
                activateExclusivePlayback(paragraphAudioOwnerId, stopAudioPlayback)
              }}
              onPause={() => {
                setIsPlaying(false)
                releaseExclusivePlayback(paragraphAudioOwnerId)
              }}
              onEnded={() => {
                setIsPlaying(false)
                setCurrentTime(-1)
                releaseExclusivePlayback(paragraphAudioOwnerId)
              }}
              onError={() => {
                setIsPlaying(false)
                releaseExclusivePlayback(paragraphAudioOwnerId)
              }}
              onTimeUpdate={() => {
                if (audioRef.current) setCurrentTime(audioRef.current.currentTime)
              }}
              onLoadedMetadata={() => {
                if (audioRef.current) setDuration(audioRef.current.duration)
              }}
            />
          )}

          <PlayButton playing={isPlaying} disabled={!hasAudio} onClick={togglePlay} />
          <p className="text-bla leading-relaxed md:text-lg font-serif flex-1">
            {hasTimestamps && isPlaying
              ? renderWithTimestamps(timestamps, currentTime, alignedTimestampRanges)
              : paragraphContent
            }
          </p>
        </div>

        {hasAudio && duration > 0 && (
          <div className="mt-3">
            <ProgressBar
              progress={progress}
              duration={duration}
              currentTime={currentTime < 0 ? 0 : currentTime}
              onSeek={handleSeek}
            />
          </div>
        )}

        <TranslationToggle
          isOpen={isTranslationOpen}
          onToggle={onToggleTranslation}
          translation={paragraph.chineseText}
          extraContent={grammarContent}
        />
      </section>
    </>
  )
}
