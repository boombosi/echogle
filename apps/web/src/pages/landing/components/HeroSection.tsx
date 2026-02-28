import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'

export default function HeroSection() {
  return (
    <section className="w-full relative px-6 py-24 md:py-32 lg:py-48 flex flex-col items-center text-center">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-sand/20 rounded-full blur-3xl -z-10 animate-fade-in" />

      <div className="space-y-8 max-w-4xl mx-auto animate-fade-in-up">
        <span className="inline-block py-1 px-3 rounded-full bg-charcoal/5 text-charcoal/60 text-sm font-medium tracking-wide mb-4">
          Echogle —— 重新定义英语学习
        </span>

        <h1 className="text-5xl md:text-7xl font-serif font-bold text-charcoal leading-[1.1] tracking-tight">
          阅读，是通往<br />
          <span className="text-accent italic relative">
            自由
            <svg className="absolute w-full h-3 -bottom-1 left-0 text-accent/20 -z-10" viewBox="0 0 100 10" preserveAspectRatio="none">
              <path d="M0 5 Q 50 10 100 5" stroke="currentColor" strokeWidth="8" fill="none" />
            </svg>
          </span>
          的捷径
        </h1>

        <p className="text-lg md:text-xl text-stone max-w-2xl mx-auto leading-relaxed delay-200 animate-fade-in-up">
          拒绝机械式背单词。在 Echogle，通过阅读真实文章，<br className="hidden md:block" />
          在语境中自然习得地道表达，培养英语思维。
        </p>

        <div className="pt-8 delay-300 animate-fade-in-up">
          <Button asChild className="group relative h-auto text-lg font-medium px-8 py-4 rounded-full overflow-hidden transition-all hover:bg-charcoal/90 hover:shadow-xl hover:-translate-y-1">
            <Link to="/articles" className="inline-flex items-center gap-3">
              <span className="relative z-10">开始阅读之旅</span>
              <svg className="w-5 h-5 relative z-10 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </Link>
          </Button>
        </div>
      </div>
    </section>
  )
}
