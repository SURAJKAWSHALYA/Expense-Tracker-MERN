import { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, MapPin, Send, MessageSquare } from 'lucide-react';
import PublicPageLayout from '../../components/layout/PublicPageLayout';
import TiltGlassCard from '../../components/landing/TiltGlassCard';
import MagneticButton from '../../components/landing/MagneticButton';
import { BRAND } from '../../config/brand';
import { submitContactMessage } from '../../services/billingService';

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback(null);
    setLoading(true);
    try {
      const res = await submitContactMessage(form);
      setForm({ name: '', email: '', subject: '', message: '' });
      setFeedback({ type: 'success', text: res.message || 'Message submitted successfully.' });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Unable to send message right now.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <PublicPageLayout>
      <div className="mx-auto max-w-5xl px-5 sm:px-6 space-y-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center space-y-3"
        >
          <p className="text-xs font-bold uppercase tracking-[0.26em] text-[#6D4AFF] dark:text-yellow-400">
            Contact &amp; Support
          </p>
          <h1 className="text-4xl font-black tracking-tight text-[#171326] dark:text-white sm:text-5xl">
            Get in touch with CoinKeeper LK
          </h1>
          <p className="text-sm sm:text-base text-[#6B667A] dark:text-slate-300 max-w-2xl mx-auto">
            Questions about your account, privacy requests, exports, or PayHere billing? Send us a message directly.
          </p>
        </motion.div>

        <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <TiltGlassCard className="h-full" glowColor="rgba(109, 74, 255, 0.14)">
              <div className="p-7 space-y-6">
                <h2 className="text-xl font-bold text-[#171326] dark:text-white">Support Channels</h2>
                <div className="space-y-4 text-sm">
                  <div className="flex items-start gap-3">
                    <div className="p-2.5 rounded-xl bg-[#F0EBFF] text-[#6D4AFF] dark:bg-fintech-primary/20 dark:text-fintech-accent">
                      <Mail size={18} />
                    </div>
                    <div>
                      <p className="font-bold text-[#171326] dark:text-white">Email Support</p>
                      <p className="text-[#6B667A] dark:text-slate-300">{BRAND.supportEmail}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="p-2.5 rounded-xl bg-[#ECFCCB] text-[#16A34A] dark:bg-fintech-accent/20 dark:text-fintech-accent">
                      <MessageSquare size={18} />
                    </div>
                    <div>
                      <p className="font-bold text-[#171326] dark:text-white">Privacy &amp; Billing Inquiries</p>
                      <p className="text-[#6B667A] dark:text-slate-300">
                        Use this form to submit privacy requests, data inquiries, or subscription support questions.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="p-2.5 rounded-xl bg-[#FEF9C3] text-[#D97706] dark:bg-yellow-500/20 dark:text-yellow-400">
                      <MapPin size={18} />
                    </div>
                    <div>
                      <p className="font-bold text-[#171326] dark:text-white">Region</p>
                      <p className="text-[#6B667A] dark:text-slate-300">Sri Lanka (LKR Primary Support)</p>
                    </div>
                  </div>
                </div>
              </div>
            </TiltGlassCard>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <TiltGlassCard glowColor="rgba(139, 92, 246, 0.16)">
              <form onSubmit={handleSubmit} className="p-7 space-y-4">
                <h2 className="text-xl font-bold text-[#171326] dark:text-white">Send a Message</h2>

                {feedback && (
                  <div
                    className={`px-4 py-3 rounded-xl text-xs font-semibold border ${
                      feedback.type === 'success'
                        ? 'bg-[#F0FDF4] text-[#16A34A] border-[#16A34A]/20 dark:bg-emerald-500/15 dark:text-emerald-300'
                        : 'bg-[#FEF2F2] text-[#DC2626] border-[#DC2626]/20 dark:bg-red-500/15 dark:text-red-300'
                    }`}
                  >
                    {feedback.text}
                  </div>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                  <input
                    type="text"
                    required
                    placeholder="Your full name"
                    value={form.name}
                    onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                    className="w-full rounded-xl px-4 py-3 text-sm bg-[#F8F7FF] dark:bg-white/5 border border-[#E8E5F0] dark:border-white/10 text-[#171326] dark:text-white focus:outline-none focus:border-[#6D4AFF] dark:focus:border-yellow-400"
                  />
                  <input
                    type="email"
                    required
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                    className="w-full rounded-xl px-4 py-3 text-sm bg-[#F8F7FF] dark:bg-white/5 border border-[#E8E5F0] dark:border-white/10 text-[#171326] dark:text-white focus:outline-none focus:border-[#6D4AFF] dark:focus:border-yellow-400"
                  />
                </div>

                <input
                  type="text"
                  required
                  placeholder="Subject"
                  value={form.subject}
                  onChange={(e) => setForm((p) => ({ ...p, subject: e.target.value }))}
                  className="w-full rounded-xl px-4 py-3 text-sm bg-[#F8F7FF] dark:bg-white/5 border border-[#E8E5F0] dark:border-white/10 text-[#171326] dark:text-white focus:outline-none focus:border-[#6D4AFF] dark:focus:border-yellow-400"
                />

                <textarea
                  required
                  rows={5}
                  placeholder="How can we help?"
                  value={form.message}
                  onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
                  className="w-full rounded-xl px-4 py-3 text-sm bg-[#F8F7FF] dark:bg-white/5 border border-[#E8E5F0] dark:border-white/10 text-[#171326] dark:text-white focus:outline-none focus:border-[#6D4AFF] dark:focus:border-yellow-400"
                />

                <MagneticButton
                  type="submit"
                  variant="primary"
                  disabled={loading}
                  className="px-6 py-3 text-sm font-bold"
                >
                  <Send size={15} />
                  {loading ? 'Sending...' : 'Send Message'}
                </MagneticButton>
              </form>
            </TiltGlassCard>
          </motion.div>
        </div>
      </div>
    </PublicPageLayout>
  );
}
