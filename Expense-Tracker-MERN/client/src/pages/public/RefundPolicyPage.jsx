import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import PublicPageLayout from '../../components/layout/PublicPageLayout';
import { BRAND } from '../../config/brand';

export default function RefundPolicyPage() {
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
            Refund &amp; Cancellation Policy
          </h1>
          <p className="text-xs font-semibold text-[#6B667A] dark:text-slate-400">
            Last Updated: December 19, 2026
          </p>
          <div className="rounded-2xl border border-amber-300/70 bg-amber-50/90 dark:bg-amber-500/10 dark:border-amber-500/30 p-4 text-xs text-amber-900 dark:text-amber-200">
            Notice: This Refund Policy should be reviewed by qualified legal counsel and aligned with your PayHere merchant agreement before public commercial launch.
          </div>
        </header>

        <div className="rounded-[28px] border border-[#E8E5F0] dark:border-white/10 bg-white/95 dark:bg-[#160d24]/85 backdrop-blur-xl shadow-sm dark:shadow-glass p-7 sm:p-10 space-y-6 text-sm leading-7 text-[#6B667A] dark:text-slate-300">
          <section className="space-y-2">
            <h2 className="text-lg font-bold text-[#171326] dark:text-white">1. Free Plan</h2>
            <p>The CoinKeeper LK Free plan costs LKR 0 and involves no recurring charges or payment obligations.</p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-[#171326] dark:text-white">2. Subscription Cancellation</h2>
            <p>You can cancel recurring auto-renewal at any time from the Pricing page while signed in. Disabling auto-renewal stops future billing cycles cleanly without deleting your transaction history.</p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-[#171326] dark:text-white">3. Refunds for Paid Orders</h2>
            <p>Because digital access to paid subscription entitlements is provisioned upon verified PayHere webhook settlement, payments for completed billing periods are generally non-refundable unless a duplicate charge or verified technical billing error occurred, or as required by applicable consumer protection law and PayHere Sri Lanka settlement rules.</p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-[#171326] dark:text-white">4. Failed or Cancelled Checkouts</h2>
            <p>If a PayHere checkout is cancelled or fails before settlement, your account remains on the Free tier (or its existing active plan) and no paid upgrade is applied.</p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-[#171326] dark:text-white">5. How to Request Billing Review</h2>
            <p>
              To report a duplicate or erroneous charge, contact <span className="font-semibold text-[#171326] dark:text-white">{BRAND.supportEmail}</span> with your PayHere order ID via our <Link to="/contact" className="font-bold text-[#6D4AFF] dark:text-yellow-400 underline">Contact page</Link>.
            </p>
          </section>
        </div>
      </motion.article>
    </PublicPageLayout>
  );
}
