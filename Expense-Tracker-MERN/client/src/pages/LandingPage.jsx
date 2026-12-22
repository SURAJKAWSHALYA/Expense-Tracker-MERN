import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, MotionConfig, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import Navbar from '../components/layout/Navbar';
import Features from '../components/layout/Features';
import HowItWorks from '../components/layout/HowItWorks';
import Testimonials from '../components/layout/Testimonials';
import Pricing from '../components/layout/Pricing';
import CTA from '../components/layout/CTA';
import Footer from '../components/layout/Footer';
import CinematicIntroOverlay from '../components/landing/CinematicIntroOverlay';
import SpiralParticleCanvas from '../components/landing/SpiralParticleCanvas';
import CinematicHero from '../components/landing/CinematicHero';
import CinematicAnalyticsShowcase from '../components/landing/CinematicAnalyticsShowcase';
import TiltGlassCard from '../components/landing/TiltGlassCard';
import { BRAND } from '../config/brand';

const INTRO_SESSION_KEY = 'ck_intro_seen';

export default function LandingPage() {
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();

  const [showIntro, setShowIntro] = useState(() => {
    if (typeof window === 'undefined') return false;
    try {
      return sessionStorage.getItem(INTRO_SESSION_KEY) !== '1';
    } catch {
      return false;
    }
  });

  const handleIntroComplete = useCallback(() => {
    setShowIntro(false);
    try {
      sessionStorage.setItem(INTRO_SESSION_KEY, '1');
    } catch {
      // Ignore storage access errors
    }
  }, []);

  // Scroll-driven ambient Purple & Yellow lighting shifts (GPU transforms only)
  const purpleGlowY = useTransform(scrollYProgress, [0, 1], ['0%', '45%']);
  const goldGlowY = useTransform(scrollYProgress, [0, 1], ['10%', '-35%']);
  const glowOpacity = useTransform(scrollYProgress, [0, 0.4, 0.85, 1], [0.6, 0.9, 0.7, 0.5]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen overflow-x-clip bg-[#F5F6FA] dark:bg-fintech-dark text-[#171326] dark:text-white transition-colors duration-300 selection:bg-[#6D4AFF]/20 selection:text-[#6D4AFF] dark:selection:bg-yellow-400/25 dark:selection:text-yellow-300">
        {/* Opening Cinematic Intro Sequence */}
        {showIntro && !shouldReduceMotion && (
          <CinematicIntroOverlay onComplete={handleIntroComplete} />
        )}

        {/* Top Scroll Progress Indicator */}
        <motion.div
          aria-hidden="true"
          style={{ scaleX: scrollYProgress }}
          className="fixed left-0 right-0 top-0 z-40 h-[2px] origin-left bg-gradient-to-r from-[#6D4AFF] via-[#8B5CF6] to-[#FACC15] dark:to-fintech-accent"
        />

        {/* Ambient Floating Particles & Brand Atmospheric Glows */}
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
          <motion.div
            style={shouldReduceMotion ? undefined : { y: purpleGlowY, opacity: glowOpacity }}
            className="will-change-transform absolute -left-32 top-16 h-[34rem] w-[34rem] rounded-full bg-[#6D4AFF]/10 dark:bg-[#8B5CF6]/15 blur-[140px]"
          />
          <motion.div
            style={shouldReduceMotion ? undefined : { y: goldGlowY, opacity: glowOpacity }}
            className="will-change-transform absolute -right-32 bottom-10 h-[30rem] w-[30rem] rounded-full bg-[#FACC15]/12 dark:bg-yellow-400/10 blur-[140px]"
          />

          <SpiralParticleCanvas mode="ambient" />
        </div>

        <Navbar />

        <main className="relative z-10">
          <CinematicHero />

          {/* About */}
          <motion.section
            id="about"
            initial={shouldReduceMotion ? false : { opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className="mx-auto max-w-7xl px-5 pb-24 sm:px-8"
          >
            <div className="rounded-[32px] border border-[#E8E5F0] dark:border-white/10 bg-white/95 dark:bg-[#160d24]/85 p-8 shadow-[0_8px_28px_rgba(23,19,38,0.045)] dark:shadow-2xl backdrop-blur-xl sm:p-14 transition-colors duration-300">
              <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
                <div className="space-y-6">
                  <p className="text-sm uppercase tracking-[0.26em] text-[#6D4AFF] dark:text-yellow-400 transition-colors">
                    About {BRAND.name}
                  </p>
                  <h2 className="text-3xl font-semibold tracking-tight text-[#171326] dark:text-white sm:text-4xl transition-colors">
                    A smarter way to track spending and save with confidence.
                  </h2>
                  <p className="max-w-2xl text-lg leading-8 text-[#6B667A] dark:text-slate-300 transition-colors">
                    {BRAND.name} brings income, expenses, budgets, savings goals, and financial reports into one clear view built for personal finance management.
                  </p>
                  <div className="flex flex-wrap gap-3 text-sm">
                    {['LKR Currency Support', 'Budget Threshold Alerts', 'CSV & JSON Exports', 'Light & Dark Themes'].map((item) => (
                      <span
                        key={item}
                        className="rounded-full border border-[#E8E5F0] dark:border-yellow-400/20 bg-[#F8F7FF] dark:bg-yellow-400/10 px-4 py-2 font-medium text-[#6D4AFF] dark:text-yellow-400 transition-colors"
                      >
                        ✓ {item}
                      </span>
                    ))}
                  </div>
                  <div>
                    <Link
                      to="/about"
                      className="inline-flex items-center gap-1.5 text-sm font-bold text-[#6D4AFF] hover:underline dark:text-yellow-400"
                    >
                      Learn more about {BRAND.name} →
                    </Link>
                  </div>
                </div>

                <div className="grid gap-4">
                  <TiltGlassCard
                    glowColor="rgba(109, 74, 255, 0.22)"
                    className="!bg-gradient-to-br !from-[#6D4AFF] !to-[#8B5CF6] dark:!from-fuchsia-600/25 dark:!to-[#6D4AFF]/25 !border-transparent dark:!border-white/10"
                  >
                    <div className="p-7 text-white">
                      <p className="text-xs uppercase tracking-[0.24em] text-[#F0EBFF] dark:text-slate-300">
                        Built for clarity
                      </p>
                      <p className="mt-4 text-xl font-semibold leading-8">
                        Keep your monthly budget and cash flow predictable in one dashboard.
                      </p>
                    </div>
                  </TiltGlassCard>

                  <TiltGlassCard glowColor="rgba(250, 204, 21, 0.16)">
                    <div className="p-7">
                      <p className="text-xs uppercase tracking-[0.24em] text-[#6B667A] dark:text-yellow-400">
                        Export anytime
                      </p>
                      <p className="mt-4 text-xl font-semibold leading-8 text-[#171326] dark:text-white">
                        Download CSV transaction sheets, printable financial summaries, and full backups.
                      </p>
                    </div>
                  </TiltGlassCard>
                </div>
              </div>
            </div>
          </motion.section>

          <CinematicAnalyticsShowcase />

          <Features />
          <HowItWorks />
          <Testimonials />
          <Pricing />
          <CTA />

          {/* Resources / Quick Links */}
          <motion.section
            id="resources"
            initial={shouldReduceMotion ? false : { opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className="mx-auto max-w-7xl px-5 pb-20 sm:px-8"
          >
            <div className="rounded-[32px] border border-[#E8E5F0] dark:border-white/10 bg-white/95 dark:bg-[#160d24]/85 p-8 shadow-[0_8px_28px_rgba(23,19,38,0.045)] dark:shadow-2xl backdrop-blur-xl sm:p-14 transition-colors duration-300">
              <div className="mb-10 space-y-4 text-center">
                <p className="text-sm uppercase tracking-[0.26em] text-[#6D4AFF] dark:text-yellow-400">Guides &amp; Support</p>
                <h2 className="text-3xl font-semibold tracking-tight text-[#171326] dark:text-white sm:text-4xl">
                  Questions, documentation, and support
                </h2>
              </div>
              <div className="grid gap-6 lg:grid-cols-3">
                {[
                  {
                    tag: 'Help Center',
                    title: 'Getting Started & Workflows',
                    description: 'Step-by-step guides for tracking transactions, setting budgets, managing savings goals, and exporting records.',
                    to: '/help',
                    cta: 'Visit Help Center',
                  },
                  {
                    tag: 'FAQ',
                    title: 'Frequently Asked Questions',
                    description: 'Find clear answers about pricing plans, PayHere checkout, data exports, privacy, and deleting your account.',
                    to: '/faq',
                    cta: 'Read FAQ',
                  },
                  {
                    tag: 'Contact',
                    title: 'Reach Our Support Team',
                    description: 'Have a question about CoinKeeper LK or billing? Send a message directly through our contact form.',
                    to: '/contact',
                    cta: 'Contact Support',
                  },
                ].map((card) => (
                  <TiltGlassCard key={card.title} glowColor="rgba(139, 92, 246, 0.16)">
                    <Link to={card.to} className="group flex h-full flex-col gap-4 p-7">
                      <span className="self-start rounded-full bg-[#F0EBFF] dark:bg-yellow-400/10 px-3 py-1 text-xs font-semibold text-[#6D4AFF] dark:text-yellow-400">
                        {card.tag}
                      </span>
                      <h3 className="text-xl font-semibold text-[#171326] dark:text-white">{card.title}</h3>
                      <p className="flex-1 text-sm leading-7 text-[#6B667A] dark:text-slate-300">{card.description}</p>
                      <span className="text-sm font-bold text-[#6D4AFF] dark:text-yellow-400">
                        {card.cta} →
                      </span>
                    </Link>
                  </TiltGlassCard>
                ))}
              </div>
            </div>
          </motion.section>
        </main>

        <Footer />
      </div>
    </MotionConfig>
  );
}
