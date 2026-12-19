import { Link } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import Hero from '../components/layout/Hero';
import Features from '../components/layout/Features';
import HowItWorks from '../components/layout/HowItWorks';
import Testimonials from '../components/layout/Testimonials';
import Pricing from '../components/layout/Pricing';
import CTA from '../components/layout/CTA';
import Footer from '../components/layout/Footer';
import { BRAND } from '../config/brand';

export default function LandingPage() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-[#F5F6FA] dark:bg-fintech-dark transition-colors duration-300">
      <Navbar />

      <main className="relative">
        <Hero />

        {/* About */}
        <section id="about" className="mx-auto max-w-7xl px-6 pb-24 md:px-8">
          <div className="rounded-[32px] border border-[#E8E5F0] dark:border-white/10 bg-white dark:bg-slate-900/40 p-10 shadow-[0_8px_28px_rgba(23,19,38,0.045)] dark:shadow-2xl backdrop-blur-md sm:p-14 transition-colors duration-300">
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
                    <span key={item} className="rounded-full border border-[#E8E5F0] dark:border-yellow-400/20 bg-[#F8F7FF] dark:bg-yellow-400/10 px-4 py-2 font-medium text-[#6D4AFF] dark:text-yellow-400 transition-colors">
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
                <div className="rounded-[28px] bg-gradient-to-br from-[#6D4AFF] to-[#8B5CF6] dark:from-fuchsia-600/20 dark:to-cyan-500/20 p-7 text-white shadow-xl shadow-[#6D4AFF]/20 border border-transparent dark:border-white/10 backdrop-blur-sm transition-colors">
                  <p className="text-xs uppercase tracking-[0.24em] text-[#F0EBFF] dark:text-slate-400">Built for clarity</p>
                  <p className="mt-4 text-xl font-semibold leading-8">Keep your monthly budget and cash flow predictable in one dashboard.</p>
                </div>
                <div className="rounded-[28px] border border-[#E8E5F0] dark:border-white/10 bg-[#F8F7FF] dark:bg-white/5 p-7 text-[#171326] dark:text-white shadow-sm backdrop-blur-sm transition-colors">
                  <p className="text-xs uppercase tracking-[0.24em] text-[#6B667A] dark:text-slate-400 transition-colors">Export anytime</p>
                  <p className="mt-4 text-xl font-semibold leading-8">Download CSV transaction sheets, printable financial summaries, and full backups.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <Features />
        <HowItWorks />
        <Testimonials />
        <Pricing />
        <CTA />

        {/* Resources / Quick Links */}
        <section id="resources" className="mx-auto max-w-7xl px-6 pb-20 md:px-8">
          <div className="rounded-[32px] border border-[#E8E5F0] dark:border-white/10 bg-white dark:bg-slate-900/40 p-10 shadow-[0_8px_28px_rgba(23,19,38,0.045)] dark:shadow-2xl backdrop-blur-md sm:p-14 transition-colors duration-300">
            <div className="space-y-4 text-center mb-10">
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
                <Link
                  key={card.title}
                  to={card.to}
                  className="group flex flex-col gap-4 rounded-[24px] border border-[#E8E5F0] dark:border-white/10 bg-[#F8F7FF] dark:bg-white/5 p-7 shadow-sm transition hover:-translate-y-1 hover:bg-white dark:hover:bg-white/10"
                >
                  <span className="inline-block rounded-full bg-[#F0EBFF] dark:bg-yellow-400/10 px-3 py-1 text-xs font-semibold text-[#6D4AFF] dark:text-yellow-400 self-start">
                    {card.tag}
                  </span>
                  <h3 className="text-xl font-semibold text-[#171326] dark:text-white">{card.title}</h3>
                  <p className="flex-1 text-sm leading-7 text-[#6B667A] dark:text-slate-300">{card.description}</p>
                  <span className="text-sm font-bold text-[#6D4AFF] dark:text-yellow-400">{card.cta} →</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
