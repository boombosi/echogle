import { useState } from 'react'
import ComprehensionQuiz from '@/components/quiz/ComprehensionQuiz'
import ReadingSettings from '@/components/article/ReadingSettings'
import type { QuizLayout } from '@/types'

const DEMO_QUIZ = {
  articleId: 'demo',
  questions: [
    {
      id: 'q1',
      question: 'What is the main topic of this article?',
      options: [
        'The history of renewable energy',
        'The growth and challenges of renewable energy',
        'The decline of fossil fuels',
        'Government policies on climate change',
      ] as [string, string, string, string],
      correctIndex: 1,
      explanation: '文章主要讨论了可再生能源的增长及其面临的挑战，特别是储能技术方面。',
    },
    {
      id: 'q2',
      question: 'By how much have solar panel costs dropped since 2010?',
      options: [
        'About 50%',
        'About 30%',
        'Nearly 90%',
        'About 70%',
      ] as [string, string, string, string],
      correctIndex: 2,
      explanation: '文章明确指出太阳能电池板成本自2010年以来下降了近90%。',
    },
    {
      id: 'q3',
      question: 'What is identified as the main challenge for renewable energy?',
      options: [
        'Government regulation',
        'Energy storage technology',
        'Public acceptance',
        'Manufacturing capacity',
      ] as [string, string, string, string],
      correctIndex: 1,
      explanation: '文章提到储能技术需要进一步发展以应对太阳能和风能的间歇性特点。',
    },
  ],
}

const DEMO_ARTICLE = {
  title: 'The Future of Renewable Energy',
  paragraphs: [
    'Renewable energy sources have seen unprecedented growth in the past decade. Solar and wind power now account for over 20% of global electricity generation. The cost of solar panels has dropped by nearly 90% since 2010, making it increasingly competitive with fossil fuels.',
    'Governments worldwide are setting ambitious targets for renewable energy adoption. The European Union aims to achieve 40% renewable energy by 2030. China has become the world\'s largest producer of solar panels and wind turbines.',
    'However, challenges remain. Energy storage technology needs to advance further to handle the intermittent nature of solar and wind power. Battery technology is improving rapidly, but grid-scale storage solutions are still expensive and limited in capacity.',
  ],
}

export default function QuizDemoPage() {
  const [quizLayout, setQuizLayout] = useState<QuizLayout>(() => {
    const stored = localStorage.getItem('echogle-quiz-layout')
    return stored === 'side' ? 'side' : 'bottom'
  })

  const handleLayoutChange = (layout: QuizLayout) => {
    setQuizLayout(layout)
    localStorage.setItem('echogle-quiz-layout', layout)
  }

  return (
    <div className="min-h-screen bg-cream p-6">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-2xl font-bold text-charcoal mb-2">阅读理解测验 - 功能演示</h1>
        <p className="text-stone text-sm mb-6">无需登录，直接查看测验组件的两种布局模式</p>

        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-charcoal">📖 {DEMO_ARTICLE.title}</h2>
          <ReadingSettings
            currentLayout={quizLayout}
            onLayoutChange={handleLayoutChange}
            hasQuiz
          />
        </div>

        {quizLayout === 'side' ? (
          <>
            <div className="flex gap-6 items-start">
              <div className="flex-1 min-w-0 space-y-4">
                {DEMO_ARTICLE.paragraphs.map((text, i) => (
                  <section key={i} className="bg-sand rounded-2xl p-5 md:p-8">
                    <p className="text-charcoal leading-relaxed md:text-lg font-serif">{text}</p>
                  </section>
                ))}
              </div>
              <div className="hidden lg:block w-80 flex-shrink-0 sticky top-24">
                <ComprehensionQuiz questions={DEMO_QUIZ.questions} />
              </div>
            </div>
            <div className="block lg:hidden mt-8">
              <ComprehensionQuiz questions={DEMO_QUIZ.questions} />
            </div>
          </>
        ) : (
          <>
            <div className="space-y-4">
              {DEMO_ARTICLE.paragraphs.map((text, i) => (
                <section key={i} className="bg-sand rounded-2xl p-5 md:p-8">
                  <p className="text-charcoal leading-relaxed md:text-lg font-serif">{text}</p>
                </section>
              ))}
            </div>
            <div className="mt-8">
              <ComprehensionQuiz questions={DEMO_QUIZ.questions} />
            </div>
          </>
        )}
      </div>
    </div>
  )
}
