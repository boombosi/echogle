import { useEffect } from 'react'
import HeroSection from './components/HeroSection'
import PhilosophySection from './components/PhilosophySection'
import FeaturesSection from './components/FeaturesSection'
import CtaSection from './components/CtaSection'

/**
 * 落地页（首页）
 * 组合展示品牌愿景、产品特色、核心理念以及引导区域
 */
export default function LandingPage() {
  // 页面加载时滚动到顶部
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  return (
    <div className="flex flex-col items-center overflow-hidden">
      {/* 英雄区：第一眼品牌视觉与主行动按钮 */}
      <HeroSection />
      
      {/* 理念区：阐述产品背后的教育逻辑 */}
      <PhilosophySection />
      
      {/* 特色区：具体功能展示（带动画效果） */}
      <FeaturesSection />
      
      {/* 行动引导区：鼓励用户开始使用 */}
      <CtaSection />
    </div>
  )
}
