import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Check, CreditCard, ShieldAlert, Zap } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  getPlans,
  getMySubscription,
  createCheckoutSession,
  cancelSubscription,
  submitPayHereForm,
} from '../../services/billingService';
import TiltGlassCard from '../landing/TiltGlassCard';
import MagneticButton from '../landing/MagneticButton';

export default function Pricing() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [plans, setPlans] = useState([]);
  const [gateway, setGateway] = useState(null);
  const [yearly, setYearly] = useState(false);
  const [paymentMode, setPaymentMode] = useState('one_time');
  const [loading, setLoading] = useState(true);
  const [currentSub, setCurrentSub] = useState(null);
  const [actionBusy, setActionBusy] = useState('');
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const paymentState = params.get('payment');
    if (paymentState === 'return') {
      setFeedback({
        type: 'info',
        text: 'Returned from PayHere checkout. Paid plan activation takes effect once PayHere server webhook verification succeeds.',
      });
    } else if (paymentState === 'cancelled') {
      setFeedback({
        type: 'warning',
        text: 'Checkout was cancelled. Your current plan has not been changed.',
      });
    }
  }, [location.search]);

  useEffect(() => {
    let active = true;
    const loadBilling = async () => {
      setLoading(true);
      try {
        const res = await getPlans();
        if (active && Array.isArray(res?.plans)) {
          setPlans(res.plans);
          setGateway(res.paymentGateway || null);
        }
        if (user) {
          const sub = await getMySubscription().catch(() => null);
          if (active && sub) setCurrentSub(sub);
        }
      } catch (err) {
        if (active) {
          setFeedback({
            type: 'error',
            text: 'Unable to load pricing plans from server right now.',
          });
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    loadBilling();
    return () => {
      active = false;
    };
  }, [user]);

  const handleUpgrade = async (plan) => {
    setFeedback(null);
    if (plan.id === 'free') {
      navigate(user ? '/dashboard' : '/register');
      return;
    }

    if (!user) {
      navigate(`/register?plan=${plan.id}&cycle=${yearly ? 'yearly' : 'monthly'}`);
      return;
    }

    setActionBusy(plan.id);
    try {
      const res = await createCheckoutSession({
        planId: plan.id,
        billingCycle: yearly ? 'yearly' : 'monthly',
        paymentMode,
      });
      if (res?.configured && res?.checkout?.checkoutUrl) {
        submitPayHereForm(res.checkout.checkoutUrl, res.checkout.params);
      }
    } catch (err) {
      setFeedback({
        type: 'warning',
        text: err.response?.data?.message || 'Unable to start PayHere checkout.',
      });
    } finally {
      setActionBusy('');
    }
  };

  const handleCancelSubscription = async () => {
    setActionBusy('cancel');
    setFeedback(null);
    try {
      const res = await cancelSubscription();
      setFeedback({ type: 'success', text: res.message || 'Auto-renewal cancelled.' });
      const sub = await getMySubscription().catch(() => null);
      if (sub) setCurrentSub(sub);
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Failed to cancel subscription.',
      });
    } finally {
      setActionBusy('');
    }
  };

  return (
    <motion.section
      id="pricing"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.5 }}
      className="mx-auto w-full max-w-7xl px-5 pb-24 sm:px-8"
    >
      <div className="mb-12 text-center">
        <p className="text-sm uppercase tracking-[0.26em] text-[#6D4AFF] dark:text-yellow-400 transition-colors">
          Configurable Plans &amp; PayHere Sri Lanka
        </p>
        <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#171326] dark:text-white sm:text-4xl transition-colors">
          Plans designed for clarity
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-base sm:text-lg leading-7 text-[#6B667A] dark:text-slate-300 transition-colors">
          Pricing and plan entitlements are managed from our backend configuration. Paid plans support PayHere checkout in LKR (subject to merchant eligibility and configuration).
        </p>

        {/* Billing Cycle & Mode Toggles */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#E8E5F0] dark:border-white/10 bg-white dark:bg-[#160d24]/80 p-1 px-2 shadow-sm backdrop-blur-md">
            <button
              type="button"
              onClick={() => setYearly(false)}
              className={`rounded-full px-5 py-2 text-sm font-semibold transition ${
                !yearly
                  ? 'bg-[#6D4AFF] text-white dark:bg-yellow-400 dark:text-[#171326] shadow-md'
                  : 'text-[#6B667A] dark:text-slate-300 hover:text-[#171326] dark:hover:text-white'
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setYearly(true)}
              className={`flex items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold transition ${
                yearly
                  ? 'bg-[#6D4AFF] text-white dark:bg-yellow-400 dark:text-[#171326] shadow-md'
                  : 'text-[#6B667A] dark:text-slate-300 hover:text-[#171326] dark:hover:text-white'
              }`}
            >
              Yearly
            </button>
          </div>

          <div className="inline-flex items-center gap-2 rounded-full border border-[#E8E5F0] dark:border-white/10 bg-white dark:bg-[#160d24]/80 p-1 px-2 shadow-sm backdrop-blur-md">
            <button
              type="button"
              onClick={() => setPaymentMode('one_time')}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                paymentMode === 'one_time'
                  ? 'bg-[#F0EBFF] text-[#6D4AFF] dark:bg-fintech-primary/25 dark:text-white'
                  : 'text-[#6B667A] dark:text-slate-300'
              }`}
            >
              One-Time Checkout
            </button>
            <button
              type="button"
              onClick={() => setPaymentMode('recurring')}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                paymentMode === 'recurring'
                  ? 'bg-[#F0EBFF] text-[#6D4AFF] dark:bg-fintech-primary/25 dark:text-white'
                  : 'text-[#6B667A] dark:text-slate-300'
              }`}
            >
              Recurring Auto-Renew
            </button>
          </div>
        </div>

        {gateway && (
          <div className="mt-4 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-white border border-[#E8E5F0] text-[#6B667A] dark:bg-[#160d24]/80 dark:border-white/10 dark:text-slate-300">
            <CreditCard size={14} className="text-[#6D4AFF] dark:text-yellow-400" />
            Gateway: {gateway.provider} ({gateway.mode} mode · {gateway.configured ? 'Merchant Configured' : 'Pending Merchant Config'})
          </div>
        )}
      </div>

      {feedback && (
        <div
          className={`mb-8 mx-auto max-w-3xl px-5 py-3.5 rounded-2xl text-sm font-medium border flex items-start gap-3 ${
            feedback.type === 'success'
              ? 'bg-[#F0FDF4] text-[#16A34A] border-[#16A34A]/20 dark:bg-emerald-500/15 dark:text-emerald-300'
              : feedback.type === 'warning' || feedback.type === 'info'
                ? 'bg-amber-50 text-amber-800 border-amber-300/60 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/25'
                : 'bg-[#FEF2F2] text-[#DC2626] border-[#DC2626]/20 dark:bg-red-500/15 dark:text-red-300'
          }`}
        >
          <ShieldAlert size={18} className="shrink-0 mt-0.5" />
          <span>{feedback.text}</span>
        </div>
      )}

      {user && currentSub && (
        <div className="mb-8 mx-auto max-w-3xl rounded-2xl border border-[#E8E5F0] dark:border-white/10 bg-white dark:bg-[#160d24]/80 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 backdrop-blur-md">
          <div className="text-sm">
            <p className="font-bold text-[#171326] dark:text-white">
              Current Plan: <span className="text-[#6D4AFF] dark:text-fintech-accent uppercase">{currentSub.planName}</span> ({currentSub.status})
            </p>
            {currentSub.subscription?.currentPeriodEnd && (
              <p className="text-xs text-[#6B667A] dark:text-slate-400 mt-0.5">
                Current period ends: {new Date(currentSub.subscription.currentPeriodEnd).toLocaleDateString()}
              </p>
            )}
          </div>
          {currentSub.planId !== 'free' && currentSub.subscription?.autoRenew && !currentSub.subscription?.cancelAtPeriodEnd && (
            <button
              type="button"
              disabled={actionBusy === 'cancel'}
              onClick={handleCancelSubscription}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-[#FEF2F2] text-[#DC2626] hover:bg-[#DC2626] hover:text-white dark:bg-red-500/15 dark:text-red-400 transition-colors"
            >
              {actionBusy === 'cancel' ? 'Cancelling...' : 'Cancel Auto-Renewal'}
            </button>
          )}
        </div>
      )}

      {loading ? (
        <div className="grid gap-6 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-[460px] rounded-[28px] bg-[#E8E5F0]/70 dark:bg-white/5 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          {plans.map((plan) => {
            const amount = yearly ? plan.pricing.yearly : plan.pricing.monthly;
            const isCurrent = currentSub?.planId === plan.id && currentSub?.status === 'active';
            const budgetsLabel = plan.limits.maxBudgets === null ? 'Unlimited budgets' : `Up to ${plan.limits.maxBudgets} budgets`;
            const goalsLabel = plan.limits.maxGoals === null ? 'Unlimited savings goals' : `Up to ${plan.limits.maxGoals} savings goals`;

            return (
              <div key={plan.id} className="relative h-full">
                {plan.badge && (
                  <div className="absolute -top-3 left-1/2 z-20 -translate-x-1/2">
                    <span className="flex items-center gap-1 rounded-full bg-[#FACC15] px-4 py-1.5 text-xs font-bold text-[#171326] shadow-lg shadow-[#FACC15]/30 whitespace-nowrap">
                      <Zap size={12} />
                      {plan.badge}
                    </span>
                  </div>
                )}

                <TiltGlassCard
                  glowColor={plan.highlighted ? 'rgba(109, 74, 255, 0.25)' : 'rgba(139, 92, 246, 0.14)'}
                  className={`h-full ${
                    plan.highlighted
                      ? '!bg-gradient-to-br !from-[#6D4AFF] !via-[#6D4AFF] !to-[#8B5CF6] dark:!from-[#4c1d95]/85 dark:!via-[#2e1065]/90 dark:!to-[#160d24]/95 !border-transparent dark:!border-[#8B5CF6]/45 shadow-[0_24px_60px_rgba(109,74,255,0.25)] dark:shadow-[0_24px_60px_rgba(139,92,246,0.22)]'
                      : ''
                  }`}
                >
                  <div className="flex h-full flex-col gap-6 p-8">
                    <div>
                      <p className={`text-sm font-semibold uppercase tracking-widest ${plan.highlighted ? 'text-[#F0EBFF] dark:text-yellow-400' : 'text-[#6D4AFF] dark:text-yellow-400'}`}>
                        {plan.name}
                      </p>
                      <div className="mt-3 flex items-baseline gap-1.5">
                        <span className={`text-4xl font-bold tabular-nums ${plan.highlighted ? 'text-white' : 'text-[#171326] dark:text-white'}`}>
                          {amount === 0 ? 'Free' : `${plan.pricing.currency} ${amount.toLocaleString()}`}
                        </span>
                        {amount > 0 && (
                          <span className={`text-sm ${plan.highlighted ? 'text-[#F0EBFF] dark:text-slate-300' : 'text-[#6B667A] dark:text-slate-400'}`}>
                            /{yearly ? 'yr' : 'mo'}
                          </span>
                        )}
                      </div>
                      <p className={`mt-2 text-sm leading-6 ${plan.highlighted ? 'text-[#F0EBFF] dark:text-slate-200' : 'text-[#6B667A] dark:text-slate-300'}`}>
                        {plan.tagline}
                      </p>
                    </div>

                    <div className={`text-xs font-semibold px-3 py-2 rounded-xl ${plan.highlighted ? 'bg-white/15 text-white' : 'bg-[#F8F7FF] text-[#6B667A] dark:bg-white/5 dark:text-slate-300'}`}>
                      Limits: {budgetsLabel} · {goalsLabel}
                    </div>

                    <ul className="flex flex-col gap-3 flex-1">
                      {plan.features.map((f) => (
                        <li key={f} className="flex items-start gap-3">
                          <div className={`mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full ${plan.highlighted ? 'bg-white/20 text-[#FACC15]' : 'bg-[#F0EBFF] text-[#6D4AFF] dark:bg-white/10 dark:text-yellow-400'}`}>
                            <Check size={11} />
                          </div>
                          <span className={`text-sm leading-6 ${plan.highlighted ? 'text-white' : 'text-[#6B667A] dark:text-slate-300'}`}>{f}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="pt-1 flex justify-center">
                      <MagneticButton
                        type="button"
                        variant={isCurrent ? 'glass' : plan.highlighted ? 'yellow' : 'primary'}
                        disabled={isCurrent || actionBusy === plan.id}
                        onClick={() => handleUpgrade(plan)}
                        className="w-full py-3"
                      >
                        {actionBusy === plan.id ? 'Processing...' : isCurrent ? 'Current Active Plan' : plan.ctaLabel}
                      </MagneticButton>
                    </div>
                  </div>
                </TiltGlassCard>
              </div>
            );
          })}
        </div>
      )}

      <p className="mt-6 text-center text-xs text-[#6B667A] dark:text-slate-400">
        Need help choosing a plan? Visit our <Link to="/faq" className="font-semibold text-[#6D4AFF] dark:text-yellow-400 underline">FAQ</Link> or review our <Link to="/refund-policy" className="font-semibold text-[#6D4AFF] dark:text-yellow-400 underline">Refund &amp; Cancellation Policy</Link>.
      </p>
    </motion.section>
  );
}
