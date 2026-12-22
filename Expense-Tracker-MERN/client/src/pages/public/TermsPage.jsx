import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import PublicPageLayout from '../../components/layout/PublicPageLayout';
import { BRAND } from '../../config/brand';

export default function TermsPage() {
  return (
    <PublicPageLayout>
      <motion.article
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mx-auto max-w-4xl px-5 sm:px-6 space-y-8"
      >
        <header className="space-y-3">
          <p className="text-xs font-bold uppercase tracking-[0.26em] text-[#6D4AFF] dark:text-yellow-400">
            Legal Documentation
          </p>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-[#171326] dark:text-white">
            Terms &amp; Conditions
          </h1>
          <p className="text-xs font-semibold text-[#6B667A] dark:text-slate-400">
            Last Updated: December 19, 2026
          </p>
          <div className="rounded-2xl border border-amber-300/70 bg-amber-50/90 dark:bg-amber-500/10 dark:border-amber-500/30 p-4 text-xs text-amber-900 dark:text-amber-200">
            Notice: These Terms &amp; Conditions should be reviewed by qualified legal counsel before public commercial launch.
          </div>
        </header>

        <div className="rounded-[28px] border border-[#E8E5F0] dark:border-white/10 bg-white/95 dark:bg-[#160d24]/85 backdrop-blur-xl shadow-sm dark:shadow-glass p-7 sm:p-10 space-y-6 text-sm leading-7 text-[#6B667A] dark:text-slate-300">
          <section className="space-y-2">
            <h2 className="text-lg font-bold text-[#171326] dark:text-white">1. Acceptance of Terms</h2>
            <p>By creating an account or accessing CoinKeeper LK, you agree to be bound by these Terms &amp; Conditions and our Privacy Policy.</p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-[#171326] dark:text-white">2. Account Responsibilities &amp; Acceptable Use</h2>
            <p>You are responsible for maintaining the confidentiality of your password and JWT session, providing accurate registration information, and refraining from unauthorized access, automated scraping, or attempting to access another user&apos;s financial records.</p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-[#171326] dark:text-white">3. Financial Information Disclaimer</h2>
            <p>CoinKeeper LK is a personal expense tracking and analytics tool. Budget indicators, savings progress calculations, and statistical insights are informational summaries derived solely from user-entered records and do not constitute licensed financial, tax, investment, or legal advice.</p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-[#171326] dark:text-white">4. Subscriptions, Payments &amp; Renewals</h2>
            <p>Free tier access is provided at LKR 0. Optional paid plans (`Pro` and `Premium`) are configured centrally on the server and processed via PayHere Sri Lanka (subject to PayHere merchant eligibility and active configuration). Paid features activate only after verified PayHere server-side payment notification (`notify_url`). Recurring plans remain active until cancelled.</p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-[#171326] dark:text-white">5. Cancellation &amp; Refund Policy</h2>
            <p>
              You may disable recurring renewal at any time from the Pricing page while logged in. Refund terms are detailed in our <Link to="/refund-policy" className="font-bold text-[#6D4AFF] dark:text-yellow-400 underline">Refund Policy</Link>.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-[#171326] dark:text-white">6. Service Availability &amp; Suspension</h2>
            <p>We strive to keep CoinKeeper LK reliable, but availability is not guaranteed uninterrupted. Accounts violating acceptable use or triggering payment chargebacks may have paid entitlements suspended or revoked.</p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-[#171326] dark:text-white">7. Intellectual Property &amp; Limitation of Liability</h2>
            <p>CoinKeeper LK branding, code, and interface assets remain the property of CoinKeeper LK. To the extent permitted by applicable law, CoinKeeper LK is provided &ldquo;as is&rdquo; without liability for indirect or consequential financial losses arising from user-entered data or service interruptions.</p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-[#171326] dark:text-white">8. Contact</h2>
            <p>Questions regarding these terms may be sent to <span className="font-semibold text-[#171326] dark:text-white">{BRAND.supportEmail}</span> or via our <Link to="/contact" className="font-bold text-[#6D4AFF] dark:text-yellow-400 underline">Contact page</Link>.</p>
          </section>
        </div>
      </motion.article>
    </PublicPageLayout>
  );
}
