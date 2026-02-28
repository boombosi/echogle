import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import FadeInSection from '@/components/common/FadeInSection'

export default function CtaSection() {
  return (
    <section className="w-full bg-charcoal text-cream py-32 px-6 text-center">
      <FadeInSection>
        <h2 className="text-4xl md:text-5xl font-serif font-bold mb-8 leading-normal">
          英语学习，<br/>本该如此自然。
        </h2>
        <p className="text-lg text-white/60 mb-12 max-w-2xl mx-auto">
    从今天开始，用阅读重新定义你的英语学习之旅。
        </p>
        <Button asChild variant="accent" className="h-auto text-xl font-bold px-10 py-5 rounded-full hover:bg-white hover:text-accent transition-all duration-300 hover:scale-105 shadow-xl shadow-accent/20">
          <Link to="/articles">
            开始使用 Echogle
          </Link>
        </Button>
      </FadeInSection>
    </section>
  )
}
