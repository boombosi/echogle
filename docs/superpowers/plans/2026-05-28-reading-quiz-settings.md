# 阅读设置 & 阅读理解测验布局切换 - 实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 为文章阅读页添加阅读理解测验功能，并通过阅读设置按钮支持底部/右侧分栏两种布局切换。

**Architecture:** 新增 QuizQuestion、ComprehensionQuiz、ReadingSettings 三个组件，通过 ArticleDetailPage 的 `quizLayout` 状态控制布局。题目数据从独立 JSON 文件加载，布局偏好持久化到 localStorage。

**Tech Stack:** React + TypeScript + Tailwind CSS (shadcn/ui Button)

---

### Task 1: 创建 Quiz 类型定义

**Files:**
- Create: `apps/web/src/types/quiz.ts`
- Modify: `apps/web/src/types/index.ts`

- [ ] **Step 1: 创建 quiz.ts 类型文件**

```typescript
/** 单道选择题 */
export interface QuizQuestion {
  id: string
  question: string
  options: [string, string, string, string]
  correctIndex: number
  explanation: string
}

/** 一篇文章的测验数据 */
export interface ArticleQuiz {
  articleId: string
  questions: QuizQuestion[]
}

/** 用户作答记录 */
export interface QuizAnswer {
  questionId: string
  selectedIndex: number | null
}

/** 测验布局模式 */
export type QuizLayout = 'bottom' | 'side'
```

写入 `apps/web/src/types/quiz.ts`

- [ ] **Step 2: 在 types/index.ts 中导出 quiz 类型**

在 `apps/web/src/types/index.ts` 末尾追加：

```typescript
export * from './quiz'
```

- [ ] **Step 3: 验证编译**

```bash
cd apps/web && npx tsc --noEmit --pretty 2>&1 | head -30
```

- [ ] **Step 4: 提交**

```bash
git add apps/web/src/types/quiz.ts apps/web/src/types/index.ts
git commit -m "types: 添加 Quiz 相关类型定义"
```

---

### Task 2: 创建示例测验数据

**Files:**
- Create: `apps/web/src/data/quiz-data.json`

- [ ] **Step 1: 创建示例 JSON 数据**

```json
{
  "articleId": "1",
  "questions": [
    {
      "id": "q1",
      "question": "What is the main topic of this article?",
      "options": [
        "A. The history of renewable energy",
        "B. The growth and challenges of renewable energy",
        "C. The decline of fossil fuels",
        "D. Government policies on climate change"
      ],
      "correctIndex": 1,
      "explanation": "文章主要讨论了可再生能源的增长及其面临的挑战，特别是储能技术方面。"
    },
    {
      "id": "q2",
      "question": "By how much have solar panel costs dropped since 2010?",
      "options": [
        "A. About 50%",
        "B. About 30%",
        "C. Nearly 90%",
        "D. About 70%"
      ],
      "correctIndex": 2,
      "explanation": "文章明确指出太阳能电池板成本自2010年以来下降了近90%。"
    },
    {
      "id": "q3",
      "question": "What is identified as the main challenge for renewable energy?",
      "options": [
        "A. Government regulation",
        "B. Energy storage technology",
        "C. Public acceptance",
        "D. Manufacturing capacity"
      ],
      "correctIndex": 1,
      "explanation": "文章提到储能技术需要进一步发展以应对太阳能和风能的间歇性特点。"
    }
  ]
}
```

写入 `apps/web/src/data/quiz-data.json`

- [ ] **Step 2: 提交**

```bash
git add apps/web/src/data/quiz-data.json
git commit -m "data: 添加阅读理解测验示例数据"
```

---

### Task 3: 创建 QuizQuestion 组件

**Files:**
- Create: `apps/web/src/components/quiz/QuizQuestion.tsx`

- [ ] **Step 1: 创建单道选择题组件**

```typescript
import type { QuizQuestion as QuizQuestionType, QuizAnswer } from '@/types'

interface QuizQuestionProps {
  question: QuizQuestionType
  answer: QuizAnswer
  showResult: boolean
  onSelect: (questionId: string, optionIndex: number) => void
}

const OPTION_LABELS = ['A', 'B', 'C', 'D']

export default function QuizQuestion({
  question,
  answer,
  showResult,
  onSelect,
}: QuizQuestionProps) {
  const selectedIndex = answer.selectedIndex
  const isCorrect = showResult && selectedIndex === question.correctIndex

  return (
    <div className="border border-charcoal/10 rounded-xl p-4 bg-white">
      <p className="text-sm font-semibold text-charcoal mb-3 leading-relaxed">
        {question.question}
      </p>

      <div className="space-y-2">
        {question.options.map((option, index) => {
          const isSelected = selectedIndex === index
          const isCorrectOption = showResult && index === question.correctIndex
          const isWrongSelected = showResult && isSelected && index !== question.correctIndex

          let optionClass = 'border-charcoal/15 hover:border-accent/50 hover:bg-accent/5'
          if (isSelected && !showResult) {
            optionClass = 'border-accent bg-accent/10'
          } else if (isCorrectOption) {
            optionClass = 'border-green-500 bg-green-50'
          } else if (isWrongSelected) {
            optionClass = 'border-red-400 bg-red-50'
          }

          return (
            <button
              key={index}
              type="button"
              disabled={showResult}
              onClick={() => onSelect(question.id, index)}
              className={`w-full text-left px-4 py-2.5 rounded-lg border text-sm transition-colors ${optionClass} ${showResult ? 'cursor-default' : 'cursor-pointer'}`}
            >
              <span className="font-medium text-charcoal/60 mr-2">{OPTION_LABELS[index]}.</span>
              <span className="text-charcoal/85">{option}</span>
              {isCorrectOption && <span className="ml-2 text-green-600 text-xs">✓ 正确</span>}
              {isWrongSelected && <span className="ml-2 text-red-500 text-xs">✗</span>}
            </button>
          )
        })}
      </div>

      {showResult && (
        <div className="mt-3 pt-3 border-t border-charcoal/10">
          <p className="text-xs text-stone leading-relaxed">{question.explanation}</p>
        </div>
      )}
    </div>
  )
}
```

写入 `apps/web/src/components/quiz/QuizQuestion.tsx`

- [ ] **Step 2: 验证编译**

```bash
cd apps/web && npx tsc --noEmit --pretty 2>&1 | head -30
```

- [ ] **Step 3: 提交**

```bash
git add apps/web/src/components/quiz/QuizQuestion.tsx
git commit -m "feat: 添加 QuizQuestion 单道选择题组件"
```

---

### Task 4: 创建 ComprehensionQuiz 组件

**Files:**
- Create: `apps/web/src/components/quiz/ComprehensionQuiz.tsx`

- [ ] **Step 1: 创建测验容器组件**

```typescript
import { useState, useMemo } from 'react'
import type { QuizQuestion as QuizQuestionType, QuizAnswer } from '@/types'
import QuizQuestion from './QuizQuestion'

interface ComprehensionQuizProps {
  questions: QuizQuestionType[]
}

export default function ComprehensionQuiz({ questions }: ComprehensionQuizProps) {
  const [answers, setAnswers] = useState<Record<string, number | null>>(() => {
    const initial: Record<string, number | null> = {}
    questions.forEach(q => { initial[q.id] = null })
    return initial
  })
  const [submitted, setSubmitted] = useState(false)

  const handleSelect = (questionId: string, optionIndex: number) => {
    if (submitted) return
    setAnswers(prev => ({ ...prev, [questionId]: optionIndex }))
  }

  const score = useMemo(() => {
    if (!submitted) return null
    let correct = 0
    questions.forEach(q => {
      if (answers[q.id] === q.correctIndex) correct++
    })
    return correct
  }, [submitted, answers, questions])

  const allAnswered = useMemo(() => {
    return questions.every(q => answers[q.id] !== null)
  }, [answers, questions])

  const handleSubmit = () => {
    if (!allAnswered) return
    setSubmitted(true)
  }

  const handleRetry = () => {
    const reset: Record<string, number | null> = {}
    questions.forEach(q => { reset[q.id] = null })
    setAnswers(reset)
    setSubmitted(false)
  }

  return (
    <section className="bg-sand rounded-2xl p-5 md:p-8">
      <h3 className="text-lg font-bold text-charcoal mb-1">阅读理解测验</h3>
      <p className="text-sm text-stone mb-6">
        共 {questions.length} 题 · {submitted ? `得分: ${score}/${questions.length}` : '请选择答案后提交'}
      </p>

      <div className="space-y-4">
        {questions.map((q) => (
          <QuizQuestion
            key={q.id}
            question={q}
            answer={{ questionId: q.id, selectedIndex: answers[q.id] ?? null }}
            showResult={submitted}
            onSelect={handleSelect}
          />
        ))}
      </div>

      <div className="mt-6 flex justify-center gap-3">
        {!submitted ? (
          <button
            type="button"
            disabled={!allAnswered}
            onClick={handleSubmit}
            className="px-8 py-2.5 rounded-lg text-sm font-medium transition-colors bg-accent text-white hover:bg-accent/90 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            提交答案
          </button>
        ) : (
          <button
            type="button"
            onClick={handleRetry}
            className="px-8 py-2.5 rounded-lg text-sm font-medium transition-colors border border-charcoal/20 text-charcoal hover:bg-charcoal/5"
          >
            重新作答
          </button>
        )}
      </div>
    </section>
  )
}
```

写入 `apps/web/src/components/quiz/ComprehensionQuiz.tsx`

- [ ] **Step 2: 验证编译**

```bash
cd apps/web && npx tsc --noEmit --pretty 2>&1 | head -30
```

- [ ] **Step 3: 提交**

```bash
git add apps/web/src/components/quiz/ComprehensionQuiz.tsx
git commit -m "feat: 添加 ComprehensionQuiz 测验容器组件"
```

---

### Task 5: 创建 ReadingSettings 组件

**Files:**
- Create: `apps/web/src/components/article/ReadingSettings.tsx`

- [ ] **Step 1: 创建阅读设置按钮组件**

```typescript
import { Settings } from 'lucide-react'
import type { QuizLayout } from '@/types'

interface ReadingSettingsProps {
  currentLayout: QuizLayout
  onLayoutChange: (layout: QuizLayout) => void
  hasQuiz: boolean
}

export default function ReadingSettings({
  currentLayout,
  onLayoutChange,
  hasQuiz,
}: ReadingSettingsProps) {
  if (!hasQuiz) return null

  return (
    <div className="relative group inline-block">
      <button
        type="button"
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-stone hover:text-charcoal hover:bg-charcoal/5 transition-colors"
        aria-label="阅读设置"
      >
        <Settings className="w-3.5 h-3.5" />
        阅读设置
      </button>

      <div className="absolute right-0 top-full mt-1 w-44 bg-white rounded-xl border border-charcoal/10 shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-30 py-1">
        <p className="px-3 py-1.5 text-[11px] text-stone uppercase tracking-wider">测验位置</p>
        <button
          type="button"
          onClick={() => onLayoutChange('bottom')}
          className={`w-full text-left px-3 py-2 text-sm transition-colors hover:bg-charcoal/5 flex items-center justify-between ${currentLayout === 'bottom' ? 'text-accent font-medium' : 'text-charcoal'}`}
        >
          文章末尾
          {currentLayout === 'bottom' && <span className="text-accent text-xs">✓</span>}
        </button>
        <button
          type="button"
          onClick={() => onLayoutChange('side')}
          className={`w-full text-left px-3 py-2 text-sm transition-colors hover:bg-charcoal/5 flex items-center justify-between ${currentLayout === 'side' ? 'text-accent font-medium' : 'text-charcoal'}`}
        >
          右侧分栏
          {currentLayout === 'side' && <span className="text-accent text-xs">✓</span>}
        </button>
      </div>
    </div>
  )
}
```

写入 `apps/web/src/components/article/ReadingSettings.tsx`

- [ ] **Step 2: 验证编译**

```bash
cd apps/web && npx tsc --noEmit --pretty 2>&1 | head -30
```

- [ ] **Step 3: 提交**

```bash
git add apps/web/src/components/article/ReadingSettings.tsx
git commit -m "feat: 添加 ReadingSettings 阅读设置组件"
```

---

### Task 6: 集成到 ArticleDetailPage

**Files:**
- Modify: `apps/web/src/pages/article-detail/index.tsx`

- [ ] **Step 1: 修改 ArticleDetailPage 集成测验和设置**

在 `apps/web/src/pages/article-detail/index.tsx` 中做以下修改：

**a) 顶部 import 区追加：**

```typescript
import { useState, useEffect, useMemo, useRef } from 'react'
// 在已有 import 后追加：
import ReadingSettings from '@/components/article/ReadingSettings'
import ComprehensionQuiz from '@/components/quiz/ComprehensionQuiz'
import type { QuizLayout, ArticleQuiz } from '@/types'
import quizData from '@/data/quiz-data.json'
```

**b) 在组件内添加状态（在 `const [wordBooks, setWordBooks] = useState<WordBook[]>([])` 之后）：**

```typescript
const [quizLayout, setQuizLayout] = useState<QuizLayout>(() => {
  const stored = localStorage.getItem('echogle-quiz-layout')
  return stored === 'side' ? 'side' : 'bottom'
})
const [quiz, setQuiz] = useState<ArticleQuiz | null>(null)

// 加载测验数据
useEffect(() => {
  const articleId = typeof id === 'string' ? id.trim() : ''
  // 当前用静态数据演示，后续改为按 articleId 动态加载
  if (articleId && (quizData as ArticleQuiz).articleId === articleId) {
    setQuiz(quizData as ArticleQuiz)
  } else {
    setQuiz(null)
  }
}, [id])
```

**c) 在 `handleAnnotationClick` 函数之后添加布局切换处理：**

```typescript
const handleLayoutChange = (layout: QuizLayout) => {
  setQuizLayout(layout)
  localStorage.setItem('echogle-quiz-layout', layout)
}
```

**d) 修改 return 中的 JSX 渲染部分。**

将原来的：

```tsx
<ArticleHeader ... />
<ArticleContent ... />
```

替换为带布局切换的结构：

```tsx
<ArticleHeader
  article={articleDetail}
  categoryName={categoryName}
  difficultyName={difficultyName}
/>

<div className="flex items-center justify-end mb-4">
  <ReadingSettings
    currentLayout={quizLayout}
    onLayoutChange={handleLayoutChange}
    hasQuiz={quiz !== null}
  />
</div>

{quiz && quizLayout === 'side' ? (
  <div className="flex gap-6 items-start">
    <div className="flex-1 min-w-0">
      <ArticleContent
        article={articleDetail}
        contentRef={contentRef}
        expandedTranslations={expandedTranslations}
        activeAnnotation={activeAnnotation}
        onToggleTranslation={toggleTranslation}
        onAnnotationClick={(annotation, rect) => {
          void handleAnnotationClick(annotation, rect)
        }}
      />
    </div>
    <div className="hidden lg:block w-80 flex-shrink-0 sticky top-24">
      <ComprehensionQuiz questions={quiz.questions} />
    </div>
  </div>
) : (
  <>
    <ArticleContent
      article={articleDetail}
      contentRef={contentRef}
      expandedTranslations={expandedTranslations}
      activeAnnotation={activeAnnotation}
      onToggleTranslation={toggleTranslation}
      onAnnotationClick={(annotation, rect) => {
        void handleAnnotationClick(annotation, rect)
      }}
    />
    {quiz && (
      <div className="mt-8">
        <ComprehensionQuiz questions={quiz.questions} />
      </div>
    )}
  </>
)}
```

- [ ] **Step 2: 验证 TypeScript 编译和 ESLint**

```bash
cd apps/web && npx tsc --noEmit --pretty 2>&1 | head -30
```

```bash
cd apps/web && npm run lint 2>&1 | tail -20
```

- [ ] **Step 3: 构建验证**

```bash
cd apps/web && npm run build 2>&1 | tail -15
```

- [ ] **Step 4: 提交**

```bash
git add apps/web/src/pages/article-detail/index.tsx
git commit -m "feat: 集成阅读理解测验与阅读设置布局切换"
```

---

### Task 7: 端到端验证

- [ ] **Step 1: 启动开发服务器**

```bash
cd apps/web && npm run dev
```

- [ ] **Step 2: 手工验证清单**
  1. 打开文章详情页 → 确认文章末尾显示"阅读理解测验"区域
  2. 点击选项 → 确认选中样式正确
  3. 全部选完 → 点击"提交答案" → 确认显示得分和解析
  4. 点击"重新作答" → 确认状态重置
  5. 鼠标悬停"阅读设置"按钮 → 确认下拉菜单出现
  6. 点击"右侧分栏" → 确认布局变为左右并排
  7. 缩小浏览器宽度至手机尺寸 → 确认自动回退到底部模式
  8. 刷新页面 → 确认布局偏好保持
  9. 点击"底部"切回 → 确认恢复正常

- [ ] **Step 3: 完成提交**

```bash
git add -A
git commit -m "chore: 验证通过，阅读测验功能完成"
```
