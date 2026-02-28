import FadeInSection from '@/components/common/FadeInSection'

export default function PhilosophySection() {
  return (
    <section className="w-full bg-white py-24 px-6 border-y border-charcoal/5">
      <div className="max-w-6xl mx-auto">
        <FadeInSection>
          <h2 className="text-3xl md:text-4xl font-serif font-bold text-center mb-16 text-charcoal">
            为什么选择 <span className="text-accent">Echogle</span> ?
          </h2>
        </FadeInSection>

        <div className="grid md:grid-cols-2 gap-12 lg:gap-24 items-center">
          {/* The Old Way */}
          <FadeInSection delay={100} className="relative group">
            <div className="absolute inset-0 bg-stone/5 transform rotate-2 rounded-3xl transition-transform group-hover:rotate-3" />
            <div className="relative bg-sand/20 p-8 md:p-12 rounded-3xl border border-stone/10">
              <div className="text-4xl mb-6 opacity-50">🛑</div>
              <h3 className="text-xl font-bold text-stone mb-4">传统机械式记忆</h3>
              <ul className="space-y-4 text-stone/80">
                <li className="flex items-center gap-3">
                  <span className="w-1.5 h-1.5 rounded-full bg-stone/40" />
                  枯燥的单词列表，背完就忘
                </li>
                <li className="flex items-center gap-3">
                  <span className="w-1.5 h-1.5 rounded-full bg-stone/40" />
                  脱离语境，只会认不会用
                </li>
                <li className="flex items-center gap-3">
                  <span className="w-1.5 h-1.5 rounded-full bg-stone/40" />
                  难以坚持，陷入反复放弃的循环
                </li>
              </ul>
            </div>
          </FadeInSection>

          {/* The Echogle Way */}
          <FadeInSection delay={300} className="relative group">
            <div className="absolute inset-0 bg-accent/5 transform -rotate-2 rounded-3xl transition-transform group-hover:-rotate-3" />
            <div className="relative bg-white p-8 md:p-12 rounded-3xl border border-accent/20 shadow-xl shadow-accent/5">
              <div className="absolute -top-6 -right-6 bg-accent text-white px-4 py-2 rounded-full text-sm font-bold shadow-lg transform rotate-12">
                推荐方式
              </div>
              <div className="text-4xl mb-6">✨</div>
              <h3 className="text-xl font-bold text-charcoal mb-4">Echogle 阅读式学习</h3>
              <ul className="space-y-4 text-charcoal/90">
                <li className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-green-100 text-green-600 flex items-center justify-center text-xs">✓</div>
                  在真实文章中遇见生词，记忆更深刻
                </li>
                <li className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-green-100 text-green-600 flex items-center justify-center text-xs">✓</div>
                  理解词汇的微妙用法，培养语感
                </li>
                <li className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-green-100 text-green-600 flex items-center justify-center text-xs">✓</div>
                  阅读本身就是乐趣，更容易坚持
                </li>
              </ul>
            </div>
          </FadeInSection>
        </div>
      </div>
    </section>
  )
}