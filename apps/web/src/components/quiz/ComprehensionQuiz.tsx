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
