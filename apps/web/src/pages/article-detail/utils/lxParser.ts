export type LxParsedNode = LxTextNode | LxTagNode

export interface LxTextNode {
  type: 'text'
  text: string
}

export interface LxTagNode {
  type: 'lx'
  id: string
  text: string
}

export interface LxParseResult {

  valid: boolean
  plainText: string
  nodes: LxParsedNode[]
  errors: string[]
}

const LX_START = '<lx'
const LX_END = '</lx>'

/**
 * 剥离文本中的 lx 标签，仅保留可见文本内容。
 */
export function stripLxTags(source: string): string {
  if (!source) return ''

  let index = 0
  let output = ''

  while (index < source.length) {
    if (source.startsWith(LX_END, index)) {
      index += LX_END.length
      continue
    }

    if (source.startsWith(LX_START, index)) {
      const closeIndex = source.indexOf('>', index)
      if (closeIndex === -1) {
        // 非法起始标签直接移除 "<lx"，剩余内容按普通文本保留，避免整段内容丢失。
        index += LX_START.length
        continue
      }
      index = closeIndex + 1
      continue
    }

    output += source[index]
    index += 1
  }

  return output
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

function toInvalidResult(source: string, errors: string[]): LxParseResult {
  const plainText = stripLxTags(source)
  return {
    valid: false,
    plainText,
    nodes: plainText ? [{ type: 'text', text: plainText }] : [],
    errors,
  }
}

/**
 * 解析 englishText 中的 lx 标签。
 * 约束：
 * 1) 仅允许 <lx id="xxx">text</lx>
 * 2) 只允许 id 属性且必须双引号
 * 3) 禁止嵌套，必须成对闭合
 */
export function parseLxTaggedText(source: string): LxParseResult {
  if (!source) {
    return {
      valid: true,
      plainText: '',
      nodes: [],
      errors: [],
    }
  }

  const nodes: LxParsedNode[] = []
  let plainText = ''
  let index = 0

  while (index < source.length) {
    const nextStart = source.indexOf(LX_START, index)
    const nextEnd = source.indexOf(LX_END, index)

    if (nextEnd !== -1 && (nextStart === -1 || nextEnd < nextStart)) {
      return toInvalidResult(source, ['出现了孤立的 </lx> 结束标签。'])
    }

    if (nextStart === -1) {
      const tail = source.slice(index)
      appendTextNode(nodes, tail)
      plainText += tail
      break
    }

    if (nextStart > index) {
      const prefix = source.slice(index, nextStart)
      appendTextNode(nodes, prefix)
      plainText += prefix
    }

    const tagCloseIndex = source.indexOf('>', nextStart)
    if (tagCloseIndex === -1) {
      return toInvalidResult(source, ['<lx ...> 标签缺少闭合符号 ">"。'])
    }

    const startTag = source.slice(nextStart, tagCloseIndex + 1)
    const startTagMatch = /^<lx id="([^"]+)">$/.exec(startTag)
    if (!startTagMatch) {
      return toInvalidResult(source, [`lx 起始标签格式非法：${startTag}`])
    }

    const id = startTagMatch[1].trim()
    if (!id) {
      return toInvalidResult(source, ['lx 标签 id 不能为空。'])
    }

    const innerStart = tagCloseIndex + 1
    const endIndex = source.indexOf(LX_END, innerStart)
    if (endIndex === -1) {
      return toInvalidResult(source, [`id="${id}" 的 lx 标签缺少 </lx> 结束标签。`])
    }

    const nestedIndex = source.indexOf(LX_START, innerStart)
    if (nestedIndex !== -1 && nestedIndex < endIndex) {
      return toInvalidResult(source, [`id="${id}" 的 lx 标签中出现嵌套标签。`])
    }

    const innerText = source.slice(innerStart, endIndex)
    if (!innerText) {
      return toInvalidResult(source, [`id="${id}" 的 lx 标签内容为空。`])
    }

    nodes.push({
      type: 'lx',
      id,
      text: innerText,
    })
    plainText += innerText

    index = endIndex + LX_END.length
  }

  return {
    valid: true,
    plainText,
    nodes,
    errors: [],
  }
}
