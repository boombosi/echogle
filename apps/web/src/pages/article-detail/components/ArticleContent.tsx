import type { RefObject } from 'react'
import type { ArticleDetail } from '@/api/article'
import type { LexicalItem } from '@/types'
import ParagraphBlock from './ParagraphBlock'

interface ArticleContentProps {
  article: ArticleDetail
  contentRef: RefObject<HTMLDivElement | null>
  expandedTranslations: Record<string, boolean>
  activeAnnotation: LexicalItem | null
  onToggleTranslation: (paragraphId: string) => void
  onAnnotationClick: (annotation: LexicalItem, rect: DOMRect) => void
}

/**
 * 文章正文区：段落渲染、翻译切换与词汇点击透传。
 */
export default function ArticleContent({
  article,
  contentRef,
  expandedTranslations,
  activeAnnotation,
  onToggleTranslation,
  onAnnotationClick,
}: ArticleContentProps) {
  return (
    <div ref={contentRef} className="space-y-8">
      {article.paragraphs.length === 0 ? (
        <section className="bg-sand rounded-2xl p-5 md:p-8">
          <p className="text-stone text-sm leading-relaxed">当前文章暂无段落内容。</p>
        </section>
      ) : (
        article.paragraphs.map(paragraph => {
          const paragraphKey = String(paragraph.id)
          return (
            <ParagraphBlock
              key={paragraphKey}
              paragraph={paragraph}
              isTranslationOpen={Boolean(expandedTranslations[paragraphKey])}
              onToggleTranslation={() => onToggleTranslation(paragraphKey)}
              activeAnnotation={activeAnnotation}
              onAnnotationClick={onAnnotationClick}
            />
          )
        })
      )}
    </div>
  )
}
