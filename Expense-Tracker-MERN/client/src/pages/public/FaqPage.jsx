import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import PublicPageLayout from '../../components/layout/PublicPageLayout';

const faqs = [
  {
    q: 'What is CoinKeeper LK?',
    a: 'CoinKeeper LK is a full-stack personal finance and expense management web application built with MongoDB, Express, React, and Node.js. It supports Sri Lankan Rupees (LKR) and multiple display currencies for tracking income, expenses, budgets, savings goals, notifications, and financial reports.',
  },
  {
    q: 'Is CoinKeeper free?',
    a: 'Yes. The Free plan provides core income and expense tracking, category management, monthly budgets, savings goals, analytics, notifications, and CSV/JSON exports at LKR 0. Optional configurable Pro and Premium tiers are also supported via PayHere.',
  },
  {
    q: 'How do subscriptions work?',
    a: 'Subscriptions and plan entitlements are managed centrally on the CoinKeeper LK server. Paid plans support monthly or yearly billing cycles through PayHere Sri Lanka (subject to merchant eligibility and server configuration), using either one-time checkout or recurring billing. Paid plans are only activated after verified PayHere server-to-server webhook confirmation.',
  },
  {
    q: 'How do I upgrade?',
    a: 'Sign in to your CoinKeeper LK account, visit the Pricing page (/pricing), choose Monthly or Yearly billing and your preferred checkout mode, and click Upgrade. When PayHere merchant credentials are configured, you will be redirected to PayHere to complete payment securely.',
  },
  {
    q: 'How do I cancel?',
    a: 'If you have an active recurring subscription, go to the Pricing page while logged in and click "Cancel Auto-Renewal". Cancellation disables future automatic renewals while preserving records and access through the end of the current period.',
  },
  {
    q: 'Is my financial information private?',
    a: 'All protected API routes require authenticated JWT tokens, local passwords are hashed with bcrypt before storage, and database queries isolate records strictly to your authenticated user ID. Please review our Privacy Policy (/privacy-policy) for full details on what is stored and how data is protected.',
  },
  {
    q: 'How can I export my data?',
    a: 'You can export filtered transactions or full analytics CSV reports directly from the Analytics page (/analytics), or open Settings (/settings) -> Data Management to export Transactions CSV, Financial Summary Reports CSV, or a complete JSON backup of your personal financial records.',
  },
  {
    q: 'How do I delete my account?',
    a: 'Open Settings (/settings) and select Privacy & Security -> Delete Account (or Data Management -> Delete Account Data to wipe financial records while keeping your login). Both actions require typing DELETE (plus password verification for local accounts) to confirm.',
  },
  {
    q: 'How does the AI assistant work?',
    a: 'CoinKeeper LK currently provides deterministic statistical Smart Insights & Forecasts inside the Analytics page (/analytics) computed directly from your MongoDB transactions, budgets, and goals (identifying spending spikes, outlier expenses, recurring items, budget overruns, and monthly averages). There is currently no separate conversational external LLM chat assistant, and no external AI provider receives your financial records.',
  },
];

export default function FaqPage() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <PublicPageLayout>
      <div className="mx-auto max-w-4xl px-5 sm:px-6 space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center space-y-3"
        >
          <p className="text-xs font-bold uppercase tracking-[0.26em] text-[#6D4AFF] dark:text-yellow-400">
            Frequently Asked Questions
          </p>
          <h1 className="text-4xl font-black tracking-tight text-[#171326] dark:text-white sm:text-5xl">
            Clear answers about CoinKeeper LK
          </h1>
          <p className="text-sm sm:text-base text-[#6B667A] dark:text-slate-300">
            Everything described here reflects implemented functionality and published policies.
          </p>
        </motion.div>

        <div className="space-y-3">
          {faqs.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <motion.div
                key={item.q}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ duration: 0.35, delay: Math.min(idx * 0.04, 0.25) }}
                className="rounded-2xl border border-[#E8E5F0] dark:border-white/10 bg-white/95 dark:bg-[#160d24]/85 overflow-hidden shadow-sm backdrop-blur-xl transition-colors hover:border-[#6D4AFF]/35 dark:hover:border-fintech-primary/40"
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                  className="w-full flex items-center justify-between gap-4 px-6 py-4 text-left font-bold text-[#171326] dark:text-white"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    size={18}
                    className={`shrink-0 text-[#6D4AFF] dark:text-yellow-400 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.24, ease: 'easeOut' }}
                      className="overflow-hidden"
                    >
                      <div className="px-6 pb-5 text-sm leading-7 text-[#6B667A] dark:text-slate-300 border-t border-[#E8E5F0]/60 dark:border-white/10 pt-3">
                        {item.a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>

        <div className="text-center pt-4 text-sm text-[#6B667A] dark:text-slate-300">
          Still have questions?{' '}
          <Link to="/contact" className="font-bold text-[#6D4AFF] dark:text-yellow-400 underline">
            Contact Support
          </Link>
        </div>
      </div>
    </PublicPageLayout>
  );
}
