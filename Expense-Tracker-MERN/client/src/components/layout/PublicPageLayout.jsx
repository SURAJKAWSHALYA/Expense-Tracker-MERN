import { useEffect } from 'react';
import { motion, MotionConfig, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import Navbar from './Navbar';
import Footer from './Footer';
import SpiralParticleCanvas from '../landing/SpiralParticleCanvas';

export default function PublicPageLayout({ children }) {
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();

  const purpleGlowY = useTransform(scrollYProgress, [0, 1], ['0%', '38%']);
  const goldGlowY = useTransform(scrollYProgress, [0, 1], ['8%', '-30%']);
  const glowOpacity = useTransform(scrollYProgress, [0, 0.5, 1], [0.65, 0.9, 0.55]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen flex flex-col bg-[#F5F6FA] dark:bg-fintech-dark text-[#171326] dark:text-white transition-colors duration-300 overflow-x-clip selection:bg-[#6D4AFF]/20 selection:text-[#6D4AFF] dark:selection:bg-yellow-400/25 dark:selection:text-yellow-300">
        {/* Top Scroll Progress Bar */}
        <motion.div
          aria-hidden="true"
          style={{ scaleX: scrollYProgress }}
          className="fixed left-0 right-0 top-0 z-40 h-[2px] origin-left bg-gradient-to-r from-[#6D4AFF] via-[#8B5CF6] to-[#FACC15] dark:to-fintech-accent"
        />

        {/* Ambient Floating Particles & Brand Atmospheric Glows */}
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
          <motion.div
            style={shouldReduceMotion ? undefined : { y: purpleGlowY, opacity: glowOpacity }}
            className="will-change-transform absolute -left-32 top-12 h-[30rem] w-[30rem] rounded-full bg-[#6D4AFF]/10 dark:bg-[#8B5CF6]/15 blur-[130px]"
          />
          <motion.div
            style={shouldReduceMotion ? undefined : { y: goldGlowY, opacity: glowOpacity }}
            className="will-change-transform absolute -right-32 bottom-10 h-[28rem] w-[28rem] rounded-full bg-[#FACC15]/10 dark:bg-yellow-400/10 blur-[130px]"
          />
          <SpiralParticleCanvas mode="ambient" />
        </div>

        <Navbar />
        <main className="relative z-10 flex-1 w-full pt-10 pb-12">{children}</main>
        <Footer />
      </div>
    </MotionConfig>
  );
}
