import FadeInSection from '@/components/common/FadeInSection'

export default function FeaturesSection() {
  return (
    <section className="w-full py-24 px-6 max-w-7xl mx-auto space-y-32">
      {/* Feature 1 */}
      <div className="grid md:grid-cols-2 gap-12 items-center">
        <FadeInSection className="order-2 md:order-1 relative">
          <div className="aspect-[4/3] bg-sand/30 rounded-2xl overflow-hidden border border-charcoal/5 relative group">
            {/* 背景卡片 - 暗示文章集合 */}
            <div className="absolute inset-8 translate-x-3 translate-y-2 rotate-2 bg-white/60 rounded-xl" />
            {/* 前景文章预览卡片 */}
            <div className="absolute inset-8 bg-white rounded-xl shadow-sm p-6 group-hover:scale-105 transition-transform duration-500 flex flex-col">
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-charcoal/5 text-charcoal/60 w-fit">Technology</span>
              <h4 className="font-serif font-bold text-sm leading-snug mt-3">The Future of Artificial Intelligence</h4>
              <p className="text-stone text-xs leading-relaxed mt-2 flex-grow">
                As technology continues to evolve at an unprecedented pace, the concept of{' '}
                <span className="text-accent font-medium underline decoration-accent/30 underline-offset-2">serendipity</span>{' '}
                remains central to breakthrough discoveries...
              </p>
              <div className="flex items-center gap-2 text-[10px] text-stone/50 mt-3 pt-3 border-t border-charcoal/5">
                <span className="w-1.5 h-1.5 rounded-full bg-accent" />
                <span>Intermediate</span>
                <span>·</span>
                <span>8 min read</span>
              </div>
            </div>
          </div>
          <div className="absolute -bottom-8 -left-8 w-48 h-48 bg-cream border border-stone/10 rounded-full flex items-center justify-center text-stone/20 text-9xl font-serif italic -z-10">
            1
          </div>
        </FadeInSection>
        <FadeInSection className="order-1 md:order-2 space-y-6">
          <h3 className="text-3xl font-serif font-bold">精选真实语料</h3>
          <p className="text-stone text-lg leading-relaxed">
            告别枯燥的教科书式文本。每一篇文章都精挑细选，无论是科技热点、文化评论还是生活随笔，确保内容有深度、有温度。
          </p>
        </FadeInSection>
      </div>

      {/* Feature 2 */}
      <div className="grid md:grid-cols-2 gap-12 items-center">
        <FadeInSection className="space-y-6">
          <h3 className="text-3xl font-serif font-bold">沉浸式单词本</h3>
          <p className="text-stone text-lg leading-relaxed">
            阅读中遇到生词？一键加入单词本。建立属于你的专属词库，持续沉淀阅读收获。
          </p>
        </FadeInSection>
        <FadeInSection className="relative">
          <div className="aspect-[4/3] bg-charcoal/5 rounded-2xl overflow-hidden border border-charcoal/5 relative group">
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="bg-white p-6 rounded-xl shadow-lg max-w-xs w-full transform group-hover:-translate-y-2 transition-transform duration-500">
                <div className="flex justify-between items-start mb-2">
                  <span className="font-bold text-lg">Serendipity</span>
                  <span className="text-accent text-sm">noun</span>
                </div>
                <p className="text-stone text-sm mb-3">The occurrence of events by chance in a happy or beneficial way.</p>
                <button className="w-full py-2 bg-sand/30 text-stone text-xs font-bold rounded hover:bg-accent hover:text-white transition-colors">ADDED</button>
              </div>
            </div>
          </div>
          <div className="absolute -top-8 -right-8 w-48 h-48 bg-cream border border-stone/10 rounded-full flex items-center justify-center text-stone/20 text-9xl font-serif italic -z-10">
            2
          </div>
        </FadeInSection>
      </div>

      {/* Feature 3 - 学习数据追踪 */}
      <div className="grid md:grid-cols-2 gap-12 items-center">
        <FadeInSection className="order-2 md:order-1 relative">
          <div className="aspect-[4/3] bg-sand/30 rounded-2xl overflow-hidden border border-charcoal/5 relative group">
            <div className="absolute inset-8 bg-white rounded-xl shadow-sm p-6 group-hover:scale-105 transition-transform duration-500">
              {/* 柱状图 */}
              <div className="flex items-end gap-2 h-3/5">
                {[40, 65, 45, 80, 55, 90, 70].map((h, i) => (
                  <div key={i} className="flex-1 bg-accent/20 rounded-t-md" style={{ height: `${h}%` }} />
                ))}
              </div>
              {/* 星期标签 */}
              <div className="flex justify-between mt-2 text-[10px] text-stone/40">
                {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => (
                  <span key={d}>{d}</span>
                ))}
              </div>
              {/* 骨架统计线 */}
              <div className="mt-3 flex gap-3">
                <div className="h-2 w-1/3 bg-stone/10 rounded" />
                <div className="h-2 w-1/4 bg-stone/10 rounded" />
              </div>
            </div>
          </div>
          <div className="absolute -bottom-8 -left-8 w-48 h-48 bg-cream border border-stone/10 rounded-full flex items-center justify-center text-stone/20 text-9xl font-serif italic -z-10">
            3
          </div>
        </FadeInSection>
        <FadeInSection className="order-1 md:order-2 space-y-6">
          <h3 className="text-3xl font-serif font-bold">学习数据追踪</h3>
          <p className="text-stone text-lg leading-relaxed">
            可视化你的阅读量、词汇积累和学习趋势，让每一点进步都清晰可见，持续激发学习动力。
          </p>
        </FadeInSection>
      </div>
    </section>
  )
}
