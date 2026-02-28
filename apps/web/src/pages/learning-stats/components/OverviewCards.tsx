import { BarChart3, Clock, Target } from 'lucide-react'

interface OverviewCardsProps {
  totalLearningMinutes: number
  totalMasteredWords: number
  totalCompletedArticles: number
}

interface CardConfig {
  key: 'totalLearningMinutes' | 'totalMasteredWords' | 'totalCompletedArticles'
  label: string
  icon: typeof Clock
}

const cards: CardConfig[] = [
  { key: 'totalLearningMinutes', label: '累计学习', icon: Clock },
  { key: 'totalMasteredWords', label: '掌握单词', icon: Target },
  { key: 'totalCompletedArticles', label: '阅读文章', icon: BarChart3 },
]

function formatLearningMinutes(totalLearningMinutes: number): string {
  const hours = Math.floor(totalLearningMinutes / 60)
  const minutes = totalLearningMinutes % 60
  if (hours === 0) {
    return `${minutes}m`
  }
  if (minutes === 0) {
    return `${hours}h`
  }
  return `${hours}h ${minutes}m`
}

/**
 * 学习数据总览卡片。
 */
export default function OverviewCards({
  totalLearningMinutes,
  totalMasteredWords,
  totalCompletedArticles,
}: OverviewCardsProps) {
  const valueMap = {
    totalLearningMinutes: formatLearningMinutes(totalLearningMinutes),
    totalMasteredWords: `${totalMasteredWords}`,
    totalCompletedArticles: `${totalCompletedArticles}`,
  }

  return (
    <section className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fade-in-up">
      {cards.map(({ key, label, icon: Icon }) => (
        <div
          key={key}
          className="bg-white p-6 rounded-2xl border border-stone/10 shadow-sm hover:shadow-md transition-shadow duration-300"
        >
          <div className="flex justify-between items-start mb-4">
            <span className="text-stone text-sm font-bold uppercase tracking-wider">{label}</span>
            <div className="p-2 bg-sand/30 rounded-xl">
              <Icon size={24} className="text-accent" />
            </div>
          </div>
          <div className="text-4xl font-bold text-charcoal tracking-tight">{valueMap[key]}</div>
        </div>
      ))}
    </section>
  )
}
