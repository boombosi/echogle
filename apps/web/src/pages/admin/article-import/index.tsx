import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import {
  importArticleParagraphAudioTimestamps,
  importArticleParagraphAudioTimestampsFull,
  importArticleParagraphs,
  type AdminArticleAudioTimestampImportResponse,
  type AdminAudioTimestampItem,
  type AdminArticleParagraphImportResponse,
  type AdminParagraphAudioTimestampImportItem,
  type AdminParagraphImportItem,
} from '@/api/adminArticle'

const PARAGRAPH_SAMPLE_JSON = `{
  "sections": [
    {
      "sectionTitle": "Using Next-Word Prediction to Complete a Chatbot Dialogue",
      "paragraphs": [
        {
          "englishText": "What puts the \"large\" in large language model is how they can have hundreds of billions of parameters.",
          "chineseText": "大语言模型之所以‘大’，在于它可能包含数千亿参数。"
        }
      ]
    }
  ]
}`

const TIMESTAMP_SAMPLE_JSON = `[
  {
    "text": "Leaders of Greenland and Denmark have rejected Trump's demands, saying it is not for sale.",
    "pronounce_text": "Leaders of Greenland and Denmark have rejected Trump's demands, saying it is not for sale.",
    "time_begin": 0,
    "time_end": 5054.829931972789,
    "text_begin": 0,
    "text_end": 90,
    "pronounce_text_begin": 0,
    "pronounce_text_end": 90
  },
  {
    "text": "On January 17, Trump threatened to impose tariffs on any country that opposes his plan.",
    "pronounce_text": "On January 17, Trump threatened to impose tariffs on any country that opposes his plan.",
    "time_begin": 5254.829931972789,
    "time_end": 17867.755102040817,
    "text_begin": 90,
    "text_end": 190,
    "pronounce_text_begin": 90,
    "pronounce_text_end": 190
  }
]`

const TIMESTAMP_FULL_SAMPLE_JSON = `[
  [
    {
      "text": "Leaders of Greenland and Denmark have rejected Trump's demands, saying it is not for sale.",
      "time_begin": 0,
      "time_end": 5054.829931972789
    }
  ],
  [
    {
      "text": "On January 17, Trump threatened to impose tariffs on any country that opposes his plan.",
      "time_begin": 5254.829931972789,
      "time_end": 17867.755102040817
    }
  ]
]`

type ObjectState = 'expectKeyOrEnd' | 'expectColon' | 'expectValue' | 'expectCommaOrEnd'
type ContainerState =
  | { type: 'object'; state: ObjectState }
  | { type: 'array'; state: 'expectValueOrEnd' | 'expectCommaOrEnd' }
type StringRole = 'key' | 'value'

type NormalizedImportResult = {
  paragraphs: AdminParagraphImportItem[]
  sourcePaths: string[]
}

type SectionedInput = {
  articleTitle?: unknown
  sections: unknown
}

type RawTimestampSegment = {
  text?: unknown
  pronounce_text?: unknown
  time_begin?: unknown
  time_end?: unknown
  text_begin?: unknown
  text_end?: unknown
  pronounce_text_begin?: unknown
  pronounce_text_end?: unknown
}

const isRecord = (value: unknown): value is Record<string, unknown> => {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/**
 * 仅修复字符串中的未转义双引号，避免误伤 JSON 结构字符。
 */
const repairUnescapedQuotes = (raw: string): string => {
  const output: string[] = []
  const stack: ContainerState[] = []
  let inString = false
  let escaped = false
  let inScalarValue = false
  let currentStringRole: StringRole = 'value'

  const topContainer = (): ContainerState | undefined => stack[stack.length - 1]

  const markValueCompleted = () => {
    const top = topContainer()
    if (!top) return

    if (top.type === 'object' && top.state === 'expectValue') {
      top.state = 'expectCommaOrEnd'
      return
    }
    if (top.type === 'array' && top.state === 'expectValueOrEnd') {
      top.state = 'expectCommaOrEnd'
    }
  }

  const resolveStringRole = (): StringRole => {
    const top = topContainer()
    if (!top) return 'value'
    if (top.type === 'object' && top.state === 'expectKeyOrEnd') return 'key'
    return 'value'
  }

  const isClosingQuote = (index: number, role: StringRole): boolean => {
    let cursor = index + 1
    while (cursor < raw.length && /\s/.test(raw[cursor])) {
      cursor += 1
    }
    const nextChar = raw[cursor]
    if (role === 'key') return nextChar === ':'
    return cursor >= raw.length || nextChar === ',' || nextChar === '}' || nextChar === ']'
  }

  const markStringCompleted = (role: StringRole) => {
    const top = topContainer()
    if (!top) return

    if (top.type === 'object') {
      if (role === 'key' && top.state === 'expectKeyOrEnd') {
        top.state = 'expectColon'
        return
      }
      if (top.state === 'expectValue') {
        top.state = 'expectCommaOrEnd'
      }
      return
    }

    if (top.state === 'expectValueOrEnd') {
      top.state = 'expectCommaOrEnd'
    }
  }

  for (let i = 0; i < raw.length; i += 1) {
    const char = raw[i]

    if (inString) {
      if (escaped) {
        output.push(char)
        escaped = false
        continue
      }
      if (char === '\\') {
        output.push(char)
        escaped = true
        continue
      }
      if (char === '"') {
        if (isClosingQuote(i, currentStringRole)) {
          output.push(char)
          inString = false
          markStringCompleted(currentStringRole)
          continue
        }
        output.push('\\"')
        continue
      }
      output.push(char)
      continue
    }

    if (inScalarValue) {
      if (char === ',' || char === '}' || char === ']') {
        inScalarValue = false
        markValueCompleted()
      } else {
        output.push(char)
        continue
      }
    }

    if (char === '"') {
      output.push(char)
      inString = true
      escaped = false
      currentStringRole = resolveStringRole()
      continue
    }
    if (/\s/.test(char)) {
      output.push(char)
      continue
    }
    if (char === '{') {
      output.push(char)
      stack.push({ type: 'object', state: 'expectKeyOrEnd' })
      continue
    }
    if (char === '[') {
      output.push(char)
      stack.push({ type: 'array', state: 'expectValueOrEnd' })
      continue
    }
    if (char === ':') {
      output.push(char)
      const top = topContainer()
      if (top?.type === 'object' && top.state === 'expectColon') {
        top.state = 'expectValue'
      }
      continue
    }
    if (char === ',') {
      output.push(char)
      const top = topContainer()
      if (top?.type === 'object' && top.state === 'expectCommaOrEnd') {
        top.state = 'expectKeyOrEnd'
      } else if (top?.type === 'array' && top.state === 'expectCommaOrEnd') {
        top.state = 'expectValueOrEnd'
      }
      continue
    }
    if (char === '}' || char === ']') {
      output.push(char)
      const expectedType = char === '}' ? 'object' : 'array'
      if (topContainer()?.type === expectedType) {
        stack.pop()
        markValueCompleted()
      }
      continue
    }

    output.push(char)
    inScalarValue = true
  }

  if (inScalarValue) {
    markValueCompleted()
  }

  return output.join('')
}

const safeParseJson = (raw: string): unknown | null => {
  try {
    return JSON.parse(raw) as unknown
  } catch {
    const repaired = repairUnescapedQuotes(raw)
    try {
      return JSON.parse(repaired) as unknown
    } catch {
      return null
    }
  }
}

/**
 * 将 sections 结构拍平为后端导入接口需要的 paragraphs[]。
 */
const normalizeImportInput = (parsed: unknown): NormalizedImportResult | null => {
  if (Array.isArray(parsed)) {
    if (parsed.length === 0) {
      toast.error('paragraphs 不能为空数组')
      return null
    }
    return {
      paragraphs: parsed as AdminParagraphImportItem[],
      sourcePaths: parsed.map((_, index) => `paragraphs[${index}]`),
    }
  }

  if (!isRecord(parsed) || !('sections' in parsed)) {
    toast.error('输入必须是 paragraphs[] 或包含 sections 的对象')
    return null
  }

  const sectionedInput = parsed as SectionedInput
  if (sectionedInput.articleTitle !== undefined && typeof sectionedInput.articleTitle !== 'string') {
    toast.error('articleTitle 必须是字符串')
    return null
  }
  if (!Array.isArray(sectionedInput.sections)) {
    toast.error('sections 必须是数组')
    return null
  }
  if (sectionedInput.sections.length === 0) {
    toast.error('sections 不能为空数组')
    return null
  }

  const paragraphs: AdminParagraphImportItem[] = []
  const sourcePaths: string[] = []
  for (let sectionIndex = 0; sectionIndex < sectionedInput.sections.length; sectionIndex += 1) {
    const sectionRaw = sectionedInput.sections[sectionIndex]
    if (!isRecord(sectionRaw)) {
      toast.error(`sections[${sectionIndex}] 必须是对象`)
      return null
    }

    const sectionTitle = sectionRaw.sectionTitle
    if (sectionTitle !== undefined && typeof sectionTitle !== 'string') {
      toast.error(`sections[${sectionIndex}].sectionTitle 必须是字符串`)
      return null
    }

    const sectionParagraphs = sectionRaw.paragraphs
    if (!Array.isArray(sectionParagraphs)) {
      toast.error(`sections[${sectionIndex}].paragraphs 必须是数组`)
      return null
    }

    for (let paragraphIndex = 0; paragraphIndex < sectionParagraphs.length; paragraphIndex += 1) {
      const paragraphRaw = sectionParagraphs[paragraphIndex]
      if (!isRecord(paragraphRaw)) {
        toast.error(`sections[${sectionIndex}].paragraphs[${paragraphIndex}] 必须是对象`)
        return null
      }

      const paragraph: AdminParagraphImportItem = {
        ...(paragraphRaw as AdminParagraphImportItem),
      }
      if (paragraph.sectionTitle === undefined && typeof sectionTitle === 'string') {
        paragraph.sectionTitle = sectionTitle
      }
      paragraphs.push(paragraph)
      sourcePaths.push(`sections[${sectionIndex}].paragraphs[${paragraphIndex}]`)
    }
  }

  if (paragraphs.length === 0) {
    toast.error('sections 中未找到可导入段落')
    return null
  }

  return { paragraphs, sourcePaths }
}

const validateParagraphs = (paragraphs: AdminParagraphImportItem[], sourcePaths: string[]): string | null => {
  if (paragraphs.length === 0) {
    return 'paragraphs 不能为空数组'
  }

  for (let index = 0; index < paragraphs.length; index += 1) {
    const row = paragraphs[index] as unknown
    const sourcePath = sourcePaths[index] ?? `paragraphs[${index}]`

    if (!isRecord(row)) return `${sourcePath} 必须是对象`
    if (typeof row.englishText !== 'string' || row.englishText.trim() === '') {
      return `${sourcePath}.englishText 不能为空`
    }
    if (typeof row.chineseText !== 'string' || row.chineseText.trim() === '') {
      return `${sourcePath}.chineseText 不能为空`
    }
    if (row.audioUrl !== undefined && typeof row.audioUrl !== 'string') {
      return `${sourcePath}.audioUrl 必须是字符串`
    }
    if (row.sectionTitle !== undefined && typeof row.sectionTitle !== 'string') {
      return `${sourcePath}.sectionTitle 必须是字符串`
    }
    if (row.metadata !== undefined && !isRecord(row.metadata)) {
      return `${sourcePath}.metadata 必须是对象`
    }
  }

  return null
}

const parseParagraphImportInput = (raw: string): AdminParagraphImportItem[] | null => {
  const trimmed = raw.trim()
  if (trimmed === '') {
    toast.error('段落 JSON 不能为空')
    return null
  }

  const parsed = safeParseJson(trimmed)
  if (!parsed) {
    toast.error('段落 JSON 格式错误（无法修复）')
    return null
  }

  const normalized = normalizeImportInput(parsed)
  if (!normalized) {
    return null
  }

  const validationError = validateParagraphs(normalized.paragraphs, normalized.sourcePaths)
  if (validationError) {
    toast.error(validationError)
    return null
  }

  return normalized.paragraphs
}

const parsePositiveInteger = (raw: string): number | null => {
  const trimmed = raw.trim()
  if (!/^\d+$/.test(trimmed)) return null
  const value = Number(trimmed)
  if (!Number.isInteger(value) || value < 1) return null
  return value
}

/**
 * 毫秒转秒并保留 3 位小数，等价毫秒级精度。
 */
const toSeconds = (milliseconds: number): number => {
  return Number((milliseconds / 1000).toFixed(3))
}

/**
 * 校验并转换单段原始时间片列表。
 */
const normalizeRawTimestampSegments = (
  rawSegments: unknown[],
  pathPrefix: string,
): AdminAudioTimestampItem[] | null => {
  if (rawSegments.length === 0) {
    toast.error(`${pathPrefix} 不能为空数组`)
    return null
  }

  const normalizedSegments: AdminAudioTimestampItem[] = []
  for (let index = 0; index < rawSegments.length; index += 1) {
    const itemRaw = rawSegments[index]
    const itemPath = `${pathPrefix}[${index}]`
    if (!isRecord(itemRaw)) {
      toast.error(`${itemPath} 必须是对象`)
      return null
    }

    const item = itemRaw as RawTimestampSegment
    if (typeof item.text !== 'string' || item.text.trim() === '') {
      toast.error(`${itemPath}.text 不能为空`)
      return null
    }
    if (typeof item.time_begin !== 'number' || !Number.isFinite(item.time_begin)) {
      toast.error(`${itemPath}.time_begin 必须是有限数值`)
      return null
    }
    if (typeof item.time_end !== 'number' || !Number.isFinite(item.time_end)) {
      toast.error(`${itemPath}.time_end 必须是有限数值`)
      return null
    }
    if (item.time_end <= item.time_begin) {
      toast.error(`${itemPath}.time_end 必须大于 time_begin`)
      return null
    }

    const start = toSeconds(item.time_begin)
    const end = toSeconds(item.time_end)
    if (end <= start) {
      toast.error(`${itemPath} 时间跨度过小，换算为秒后 end 必须大于 start`)
      return null
    }

    normalizedSegments.push({
      start,
      end,
      text: item.text,
    })
  }

  return normalizedSegments
}

/**
 * 单段导入：输入数组为原始识别片段，输出保持后端 audio_timestamp 结构。
 */
const parseTimestampImportInput = (raw: string, sortOrder: number): AdminParagraphAudioTimestampImportItem[] | null => {
  const trimmed = raw.trim()
  if (trimmed === '') {
    toast.error('时间轴 JSON 不能为空')
    return null
  }

  const parsed = safeParseJson(trimmed)
  if (!parsed) {
    toast.error('时间轴 JSON 格式错误（无法修复）')
    return null
  }
  if (!Array.isArray(parsed)) {
    toast.error('单段时间轴输入必须是数组')
    return null
  }

  const normalizedSegments = normalizeRawTimestampSegments(parsed, 'timestamps')
  if (!normalizedSegments) {
    return null
  }

  return [
    {
      sortOrder,
      audioTimestamps: normalizedSegments,
    },
  ]
}

/**
 * 全量导入：输入二维数组，外层索引 + 1 映射 sortOrder。
 */
const parseFullTimestampImportInput = (raw: string): AdminParagraphAudioTimestampImportItem[] | null => {
  const trimmed = raw.trim()
  if (trimmed === '') {
    toast.error('全量时间轴 JSON 不能为空')
    return null
  }

  const parsed = safeParseJson(trimmed)
  if (!parsed) {
    toast.error('全量时间轴 JSON 格式错误（无法修复）')
    return null
  }
  if (!Array.isArray(parsed) || parsed.length === 0) {
    toast.error('全量时间轴必须是非空二维数组')
    return null
  }

  const paragraphTimestamps: AdminParagraphAudioTimestampImportItem[] = []
  for (let rowIndex = 0; rowIndex < parsed.length; rowIndex += 1) {
    const row = parsed[rowIndex]
    if (!Array.isArray(row) || row.length === 0) {
      toast.error(`timestamps[${rowIndex}] 必须是非空数组`)
      return null
    }

    const normalizedSegments = normalizeRawTimestampSegments(row, `timestamps[${rowIndex}]`)
    if (!normalizedSegments) {
      return null
    }

    paragraphTimestamps.push({
      sortOrder: rowIndex + 1,
      audioTimestamps: normalizedSegments,
    })
  }

  return paragraphTimestamps
}

/**
 * 管理员文章导入页：段落导入 + 单段时间轴导入 + 全量时间轴导入。
 */
export default function AdminArticleImportPage() {
  const [paragraphArticleId, setParagraphArticleId] = useState('')
  const [paragraphsJson, setParagraphsJson] = useState('')
  const [isParagraphImporting, setIsParagraphImporting] = useState(false)
  const [paragraphResult, setParagraphResult] = useState<AdminArticleParagraphImportResponse | null>(null)

  const [timestampArticleId, setTimestampArticleId] = useState('')
  const [timestampSortOrder, setTimestampSortOrder] = useState('')
  const [timestampsJson, setTimestampsJson] = useState('')
  const [isTimestampImporting, setIsTimestampImporting] = useState(false)
  const [timestampResult, setTimestampResult] = useState<AdminArticleAudioTimestampImportResponse | null>(null)

  const [fullTimestampArticleId, setFullTimestampArticleId] = useState('')
  const [fullTimestampsJson, setFullTimestampsJson] = useState('')
  const [isFullTimestampImporting, setIsFullTimestampImporting] = useState(false)
  const [fullTimestampResult, setFullTimestampResult] = useState<AdminArticleAudioTimestampImportResponse | null>(null)

  const isParagraphArticleIdValid = useMemo(() => /^\d+$/.test(paragraphArticleId.trim()), [paragraphArticleId])
  const isTimestampArticleIdValid = useMemo(() => /^\d+$/.test(timestampArticleId.trim()), [timestampArticleId])
  const isTimestampSortOrderValid = useMemo(() => parsePositiveInteger(timestampSortOrder) !== null, [timestampSortOrder])
  const isFullTimestampArticleIdValid = useMemo(() => /^\d+$/.test(fullTimestampArticleId.trim()), [fullTimestampArticleId])

  const handleParagraphImport = async () => {
    if (!isParagraphArticleIdValid) {
      toast.error('段落导入的 articleId 必须是数字')
      return
    }

    const paragraphs = parseParagraphImportInput(paragraphsJson)
    if (!paragraphs) return

    setIsParagraphImporting(true)
    try {
      const response = await importArticleParagraphs({
        articleId: paragraphArticleId.trim(),
        paragraphs,
      })
      setParagraphResult(response)
      toast.success(`段落导入成功，共 ${response.insertedCount} 段`)
    } catch {
      // 错误 toast 由 request 拦截器统一处理。
    } finally {
      setIsParagraphImporting(false)
    }
  }

  const handleTimestampImport = async () => {
    if (!isTimestampArticleIdValid) {
      toast.error('单段时间轴导入的 articleId 必须是数字')
      return
    }

    const sortOrder = parsePositiveInteger(timestampSortOrder)
    if (sortOrder === null) {
      toast.error('sortOrder 必须是大于等于 1 的整数')
      return
    }

    const paragraphTimestamps = parseTimestampImportInput(timestampsJson, sortOrder)
    if (!paragraphTimestamps) return

    setIsTimestampImporting(true)
    try {
      const response = await importArticleParagraphAudioTimestamps({
        articleId: timestampArticleId.trim(),
        paragraphTimestamps,
      })
      setTimestampResult(response)
      const correctedParagraphCount = response.correctedParagraphCount ?? 0
      const correctedSegmentCount = response.correctedSegmentCount ?? 0
      toast.success(
        `单段时间轴导入成功：更新 ${response.updatedCount} 段，自动修正 ${correctedParagraphCount} 段 / ${correctedSegmentCount} 片`,
      )
    } catch {
      // 错误 toast 由 request 拦截器统一处理。
    } finally {
      setIsTimestampImporting(false)
    }
  }

  const handleFullTimestampImport = async () => {
    if (!isFullTimestampArticleIdValid) {
      toast.error('全量时间轴导入的 articleId 必须是数字')
      return
    }

    const paragraphTimestamps = parseFullTimestampImportInput(fullTimestampsJson)
    if (!paragraphTimestamps) return

    setIsFullTimestampImporting(true)
    try {
      const response = await importArticleParagraphAudioTimestampsFull({
        articleId: fullTimestampArticleId.trim(),
        paragraphTimestamps,
      })
      setFullTimestampResult(response)
      toast.success(`全量时间轴严格导入完成：更新 ${response.updatedCount} 段`)
    } catch {
      // 错误 toast 由 request 拦截器统一处理。
    } finally {
      setIsFullTimestampImporting(false)
    }
  }

  return (
    <section className="mx-auto max-w-5xl px-4 py-8 md:px-6 md:py-10">
      <header className="mb-6 rounded-2xl border border-charcoal/10 bg-sand p-5 md:p-7">
        <h1 className="text-2xl font-serif font-bold text-charcoal md:text-3xl">管理员文章导入</h1>
        <p className="mt-3 text-sm leading-relaxed text-stone">
          当前页面包含三个模块：段落导入、单段时间轴导入、全量时间轴导入。时间轴模块支持毫秒输入并自动转换为秒（保留 3 位小数），入库结构保持
          {' '}
          <code>{'[{start,end,text}]'}</code>
          。
        </p>
      </header>

      <div className="space-y-6">
        <section className="space-y-5 rounded-2xl border border-charcoal/10 bg-white p-5 md:p-7">
          <div className="space-y-1">
            <h2 className="text-lg font-semibold text-charcoal">段落导入</h2>
            <p className="text-xs text-stone">
              支持
              {' '}
              <code>paragraphs[]</code>
              {' '}
              或
              {' '}
              <code>{'{"sections":[...]}'}</code>
              两种结构，失败自动回滚。
            </p>
          </div>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-charcoal">文章 ID</span>
            <input
              type="text"
              value={paragraphArticleId}
              onChange={(event) => setParagraphArticleId(event.target.value)}
              placeholder="例如：1001"
              className="h-11 w-full rounded-xl border border-charcoal/20 px-3 text-sm text-charcoal outline-none transition-colors focus:border-charcoal/50"
            />
          </label>

          <label className="block">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-sm font-medium text-charcoal">导入 JSON（段落）</span>
              <button
                type="button"
                onClick={() => setParagraphsJson(PARAGRAPH_SAMPLE_JSON)}
                className="rounded-lg border border-charcoal/20 px-3 py-1.5 text-xs text-charcoal transition-colors hover:bg-charcoal/5"
              >
                填充示例
              </button>
            </div>
            <textarea
              value={paragraphsJson}
              onChange={(event) => setParagraphsJson(event.target.value)}
              rows={12}
              placeholder='请粘贴 paragraphs[] 或 {"sections":[...]} JSON'
              className="w-full rounded-xl border border-charcoal/20 p-3 font-mono text-xs leading-6 text-charcoal outline-none transition-colors focus:border-charcoal/50"
            />
          </label>

          <div className="flex items-center gap-3">
            <button
              type="button"
              disabled={isParagraphImporting}
              onClick={handleParagraphImport}
              className="h-11 rounded-xl bg-charcoal px-5 text-sm font-medium text-white transition-colors hover:bg-charcoal/90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isParagraphImporting ? '导入中...' : '开始导入段落'}
            </button>
          </div>

          {paragraphResult && (
            <div className="rounded-2xl border border-emerald-700/20 bg-emerald-50 p-4 text-sm text-emerald-900">
              段落导入完成：articleId = {paragraphResult.articleId}，insertedCount = {paragraphResult.insertedCount}
            </div>
          )}
        </section>

        <section className="space-y-5 rounded-2xl border border-charcoal/10 bg-white p-5 md:p-7">
          <div className="space-y-1">
            <h2 className="text-lg font-semibold text-charcoal">单段时间轴导入（毫秒输入）</h2>
            <p className="text-xs text-stone">
              每次导入一个段落，需先填写
              {' '}
              <code>sortOrder</code>
              {' '}
              后粘贴单段数组。系统会将
              {' '}
              <code>time_begin/time_end</code>
              {' '}
              从毫秒转换为秒（3位小数）后入库。
            </p>
          </div>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-charcoal">文章 ID</span>
            <input
              type="text"
              value={timestampArticleId}
              onChange={(event) => setTimestampArticleId(event.target.value)}
              placeholder="例如：1001"
              className="h-11 w-full rounded-xl border border-charcoal/20 px-3 text-sm text-charcoal outline-none transition-colors focus:border-charcoal/50"
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-charcoal">段落顺序 sortOrder</span>
            <input
              type="text"
              value={timestampSortOrder}
              onChange={(event) => setTimestampSortOrder(event.target.value)}
              placeholder="例如：1"
              className="h-11 w-full rounded-xl border border-charcoal/20 px-3 text-sm text-charcoal outline-none transition-colors focus:border-charcoal/50"
            />
          </label>

          <label className="block">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-sm font-medium text-charcoal">导入 JSON（单段时间轴）</span>
              <button
                type="button"
                onClick={() => setTimestampsJson(TIMESTAMP_SAMPLE_JSON)}
                className="rounded-lg border border-charcoal/20 px-3 py-1.5 text-xs text-charcoal transition-colors hover:bg-charcoal/5"
              >
                填充示例
              </button>
            </div>
            <textarea
              value={timestampsJson}
              onChange={(event) => setTimestampsJson(event.target.value)}
              rows={14}
              placeholder='请粘贴单段数组：[{text, time_begin, time_end, ...}]'
              className="w-full rounded-xl border border-charcoal/20 p-3 font-mono text-xs leading-6 text-charcoal outline-none transition-colors focus:border-charcoal/50"
            />
          </label>

          <div className="flex items-center gap-3">
            <button
              type="button"
              disabled={isTimestampImporting || !isTimestampSortOrderValid}
              onClick={handleTimestampImport}
              className="h-11 rounded-xl bg-charcoal px-5 text-sm font-medium text-white transition-colors hover:bg-charcoal/90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isTimestampImporting ? '导入中...' : '开始导入时间轴'}
            </button>
            <span className="text-xs text-stone">
              仅拦截目标段重复导入：同一 articleId + sortOrder 已有时间轴会拒绝，其它段仍可继续导入。
            </span>
          </div>

          {timestampResult && (
            <div className="rounded-2xl border border-emerald-700/20 bg-emerald-50 p-4 text-sm text-emerald-900">
              <p>
                单段时间轴导入完成：articleId = {timestampResult.articleId}，updatedCount = {timestampResult.updatedCount}
              </p>
              <p className="mt-1">
                自动修正：{timestampResult.correctedParagraphCount ?? 0} 段 / {timestampResult.correctedSegmentCount ?? 0} 片
              </p>
              {(timestampResult.warnings?.length ?? 0) > 0 && (
                <div className="mt-3 rounded-xl border border-amber-700/20 bg-amber-50 p-3 text-amber-900">
                  <p className="font-medium">未自动修正的 warning</p>
                  <ul className="mt-2 space-y-1 text-xs leading-5">
                    {timestampResult.warnings?.map((warning, index) => (
                      <li key={`${warning.sortOrder}-${warning.type}-${index}`}>
                        [sortOrder={warning.sortOrder}] {warning.type}：{warning.message}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </section>

        <section className="space-y-5 rounded-2xl border border-charcoal/10 bg-white p-5 md:p-7">
          <div className="space-y-1">
            <h2 className="text-lg font-semibold text-charcoal">全量时间轴导入（按段落顺序，严格模式）</h2>
            <p className="text-xs text-stone">
              输入二维数组：外层第 N 项映射段落 sortOrder=N+1，内层为该段原始识别片段数组。任一异常（数量不一致、字段非法、文本校验失败、任一段已存在时间轴、任一更新失败）都会整批失败并回滚。
            </p>
          </div>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-charcoal">文章 ID</span>
            <input
              type="text"
              value={fullTimestampArticleId}
              onChange={(event) => setFullTimestampArticleId(event.target.value)}
              placeholder="例如：1001"
              className="h-11 w-full rounded-xl border border-charcoal/20 px-3 text-sm text-charcoal outline-none transition-colors focus:border-charcoal/50"
            />
          </label>

          <label className="block">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-sm font-medium text-charcoal">导入 JSON（全量二维数组）</span>
              <button
                type="button"
                onClick={() => setFullTimestampsJson(TIMESTAMP_FULL_SAMPLE_JSON)}
                className="rounded-lg border border-charcoal/20 px-3 py-1.5 text-xs text-charcoal transition-colors hover:bg-charcoal/5"
              >
                填充示例
              </button>
            </div>
            <textarea
              value={fullTimestampsJson}
              onChange={(event) => setFullTimestampsJson(event.target.value)}
              rows={14}
              placeholder='请粘贴二维数组：[[{text,time_begin,time_end,...}], [{...}], ...]'
              className="w-full rounded-xl border border-charcoal/20 p-3 font-mono text-xs leading-6 text-charcoal outline-none transition-colors focus:border-charcoal/50"
            />
          </label>

          <div className="rounded-xl border border-amber-700/20 bg-amber-50 p-3 text-xs leading-5 text-amber-900">
            <p>严格模式说明：</p>
            <p>1. 二维数组条目数必须与文章有效段落数一致。</p>
            <p>2. 任一段已存在 audio_timestamp 将整批失败。</p>
            <p>3. 任一字段非法或文本不匹配将整批失败并回滚。</p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              disabled={isFullTimestampImporting}
              onClick={handleFullTimestampImport}
              className="h-11 rounded-xl bg-charcoal px-5 text-sm font-medium text-white transition-colors hover:bg-charcoal/90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isFullTimestampImporting ? '导入中...' : '开始全量严格导入'}
            </button>
          </div>

          {fullTimestampResult && (
            <div className="rounded-2xl border border-emerald-700/20 bg-emerald-50 p-4 text-sm text-emerald-900">
              <p>
                全量时间轴导入完成：articleId = {fullTimestampResult.articleId}，updatedCount = {fullTimestampResult.updatedCount}
              </p>
              <p className="mt-1">
                自动修正：{fullTimestampResult.correctedParagraphCount ?? 0} 段 / {fullTimestampResult.correctedSegmentCount ?? 0} 片
              </p>
            </div>
          )}
        </section>
      </div>
    </section>
  )
}
