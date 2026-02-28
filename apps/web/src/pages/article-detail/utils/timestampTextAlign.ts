import type { AudioTimestamp } from '@/types'

export interface TimestampSegmentRange {
  start: number
  end: number
}

export interface TimestampTextAlignResult {
  matched: boolean
  ranges: TimestampSegmentRange[]
  failureIndex?: number
  failureReason?: 'NOT_FOUND' | 'NON_WHITESPACE_GAP'
}

function hasNonWhitespace(text: string): boolean {
  return /\S/.test(text)
}

/**
 * 将时间片文本按顺序对齐到段落纯文本，允许片段之间仅存在空白差异（空格/换行/制表）。
 * 一旦出现非空白差异或无法定位，返回失败，调用方可回退到旧的长度累计策略。
 */
export function alignTimestampSegmentsToPlainText(
  plainText: string,
  segments: AudioTimestamp[],
): TimestampTextAlignResult {
  if (segments.length === 0) {
    return {
      matched: true,
      ranges: [],
    }
  }

  let cursor = 0
  const ranges: TimestampSegmentRange[] = []

  for (let index = 0; index < segments.length; index += 1) {
    const segmentText = segments[index]?.text ?? ''
    if (!segmentText) {
      return {
        matched: false,
        ranges: [],
        failureIndex: index,
        failureReason: 'NOT_FOUND',
      }
    }

    const matchIndex = plainText.indexOf(segmentText, cursor)
    if (matchIndex < 0) {
      return {
        matched: false,
        ranges: [],
        failureIndex: index,
        failureReason: 'NOT_FOUND',
      }
    }

    const gap = plainText.slice(cursor, matchIndex)
    if (hasNonWhitespace(gap)) {
      return {
        matched: false,
        ranges: [],
        failureIndex: index,
        failureReason: 'NON_WHITESPACE_GAP',
      }
    }

    const end = matchIndex + segmentText.length
    ranges.push({
      start: matchIndex,
      end,
    })
    cursor = end
  }

  // 末尾若仍有非空白文本，说明时间片文本与段落正文并未完整对齐。
  if (hasNonWhitespace(plainText.slice(cursor))) {
    return {
      matched: false,
      ranges: [],
      failureIndex: segments.length - 1,
      failureReason: 'NON_WHITESPACE_GAP',
    }
  }

  return {
    matched: true,
    ranges,
  }
}
