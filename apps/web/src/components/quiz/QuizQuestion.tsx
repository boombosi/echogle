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
