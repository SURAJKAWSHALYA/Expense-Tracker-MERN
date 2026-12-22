import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import PublicPageLayout from '../../components/layout/PublicPageLayout';
import { BRAND } from '../../config/brand';

export default function PrivacyPolicyPage() {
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
            Privacy Policy
          </h1>
          <p className="text-xs font-semibold text-[#6B667A] dark:text-slate-400">
            Last Updated: December 19, 2026
          </p>
          <div className="rounded-2xl border border-amber-300/70 bg-amber-50/90 dark:bg-amber-500/10 dark:border-amber-500/30 p-4 text-xs text-amber-900 dark:text-amber-200">
            Notice: This Privacy Policy is structured to accurately reflect current application behavior and should be reviewed by qualified legal counsel before public commercial launch.
          </div>
        </header>

        <div className="rounded-[28px] border border-[#E8E5F0] dark:border-white/10 bg-white/95 dark:bg-[#160d24]/85 backdrop-blur-xl shadow-sm dark:shadow-glass p-7 sm:p-10 space-y-6 text-sm leading-7 text-[#6B667A] dark:text-slate-300">
          <section className="space-y-2">
            <h2 className="text-lg font-bold text-[#171326] dark:text-white">1. Information We Collect</h2>
            <ul className="list-disc pl-5 space-y-1.5">
              <li><strong>Account Information:</strong> Full name, email address, authentication provider (`local`, `google`, or `apple`), verification status, and hashed password (for local accounts).</li>
              <li><strong>Profile Information:</strong> Optional phone number, location, short bio, display currency preference, regional settings, notification preferences, and uploaded profile pictures.</li>
              <li><strong>Financial Transaction Data:</strong> Income and expense titles, amounts, dates, categories, payment methods, descriptions, recurring flags, category budgets, savings goals, and in-app notification records you create.</li>
              <li><strong>Uploaded Media &amp; Receipt Information:</strong> Currently, profile picture uploads are processed via the profile avatar endpoint and stored in the server uploads directory. Dedicated receipt scanning/OCR storage is not active in the current build.</li>
              <li><strong>Support &amp; Subscription Metadata:</strong> Messages submitted via the Contact page (`name`, `email`, `subject`, `message`) and PayHere order/subscription references (without storing full card numbers on CoinKeeper LK servers).</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-[#171326] dark:text-white">2. How Information Is Used</h2>
            <p>
              Your information is used strictly to authenticate your session, display your financial dashboard, compute analytics reports and budget/goal calculations, deliver requested in-app notifications, persist your Settings preferences, and respond to support requests.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-[#171326] dark:text-white">3. Data Storage &amp; Security Measures</h2>
            <p>
              Structured account and financial records are stored in MongoDB via Mongoose models scoped by your authenticated user ID (`req.user._id`). Local account passwords are hashed using `bcrypt` before database storage, and protected API endpoints verify signed JSON Web Tokens (`JWT`). Uploaded profile images are stored locally on the application server under `/uploads`. CoinKeeper LK does not claim third-party security certifications or hardware-enclave encryption at this stage.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-[#171326] dark:text-white">4. AI Processing &amp; Third-Party Services</h2>
            <ul className="list-disc pl-5 space-y-1.5">
              <li><strong>Analytics &amp; Insights:</strong> Smart Insights &amp; Forecasts are computed locally on the CoinKeeper LK backend using MongoDB aggregation queries. Your financial transactions are <strong>not</strong> transmitted to external LLM/AI providers.</li>
              <li><strong>Authentication Providers:</strong> If you choose Google or Apple Sign-In, authentication tokens are verified with Google or Apple.</li>
              <li><strong>Payment Provider (PayHere):</strong> When PayHere checkout is configured and initiated for a paid subscription, checkout fields (name, email, order ID, amount, currency) are transmitted to PayHere Sri Lanka for payment processing, and webhook confirmation is verified server-side.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-[#171326] dark:text-white">5. Data Retention, Export &amp; Account Deletion</h2>
            <p>
              Your data remains stored while your account is active. From <strong>Settings → Data Management</strong> or <strong>Settings → Privacy &amp; Security</strong>, you can export your transactions (CSV), financial summary reports (CSV), or full personal archive (JSON), delete your financial data while keeping your login, or permanently delete your account and associated MongoDB records (verified by typing `DELETE` and entering your password for local accounts).
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-[#171326] dark:text-white">6. Contact for Privacy Requests</h2>
            <p>
              For privacy inquiries or data assistance, email <span className="font-semibold text-[#171326] dark:text-white">{BRAND.supportEmail}</span> or submit a request via our <Link to="/contact" className="font-bold text-[#6D4AFF] dark:text-yellow-400 underline">Contact page</Link>.
            </p>
          </section>
        </div>
      </motion.article>
    </PublicPageLayout>
  );
}
