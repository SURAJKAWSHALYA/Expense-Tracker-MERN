import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  Check,
  CreditCard,
  FileCheck2,
  Receipt,
  ShieldAlert,
  Sparkles,
  X,
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import MotionIllustration from '../components/ui/MotionIllustration';
import { useAuth } from '../context/AuthContext';
import {
  getPlans,
  getMySubscription,
  getBillingHistory,
  createCheckoutSession,
  changePlan,
  cancelSubscription,
  submitPayHereForm,
} from '../services/billingService';

const STATUS_BADGE = {
  active: 'bg-[#F0FDF4] text-[#16A34A] border-[#16A34A]/25 dark:bg-emerald-500/15 dark:text-emerald-300',
  trialing: 'bg-[#F0EBFF] text-[#6D4AFF] border-[#6D4AFF]/25 dark:bg-fintech-primary/20 dark:text-indigo-300',
  pending: 'bg-amber-50 text-amber-800 border-amber-300/60 dark:bg-amber-500/15 dark:text-amber-300',
  past_due: 'bg-amber-50 text-amber-800 border-amber-300/60 dark:bg-amber-500/15 dark:text-amber-300',
  cancelled: 'bg-slate-100 text-slate-700 border-slate-300 dark:bg-white/10 dark:text-slate-300',
  expired: 'bg-[#FEF2F2] text-[#DC2626] border-[#DC2626]/25 dark:bg-red-500/15 dark:text-red-300',
  failed: 'bg-[#FEF2F2] text-[#DC2626] border-[#DC2626]/25 dark:bg-red-500/15 dark:text-red-300',
};

export default function Billing() {
  const { refreshSubscription } = useAuth();
  const [searchParams] = useSearchParams();

  const checkoutIntentPlan = searchParams.get('checkout');
  const checkoutIntentCycle = searchParams.get('cycle') === 'yearly' ? 'yearly' : 'monthly';
  const checkoutIntentMode = searchParams.get('mode') === 'recurring' ? 'recurring' : 'one_time';

  const [plans, setPlans] = useState([]);
  const [gateway, setGateway] = useState(null);
  const [sub, setSub] = useState(null);
  const [history, setHistory] = useState({ subscriptions: [], transactions: [], consents: [] });
  const [yearly, setYearly] = useState(checkoutIntentCycle === 'yearly');
  const [paymentMode, setPaymentMode] = useState(checkoutIntentMode);
  const [loading, setLoading] = useState(true);
  const [busyKey, setBusyKey] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [confirmModal, setConfirmModal] = useState(null); // 'cancel' | 'downgrade'

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [plansRes, subRes, histRes] = await Promise.all([
        getPlans(),
        getMySubscription(),
        getBillingHistory(),
      ]);
      if (Array.isArray(plansRes?.plans)) setPlans(plansRes.plans);
      if (plansRes?.paymentGateway) setGateway(plansRes.paymentGateway);
      if (subRes) setSub(subRes);
      if (histRes) setHistory(histRes);
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Unable to load billing information.',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const startPayHereCheckout = async (planId, cycle = yearly ? 'yearly' : 'monthly', mode = paymentMode) => {
    setFeedback(null);
    setBusyKey(planId);
    try {
      const res = await createCheckoutSession({
        planId,
        billingCycle: cycle,
        paymentMode: mode,
      });
      if (res?.configured && res?.checkout?.checkoutUrl) {
        submitPayHereForm(res.checkout.checkoutUrl, res.checkout.params);
      }
    } catch (err) {
      setFeedback({
        type: 'warning',
        text: err.response?.data?.message || 'PayHere checkout could not be started.',
      });
      await loadAll();
    } finally {
      setBusyKey('');
    }
  };

  const handleConfirmAction = async () => {
    if (!confirmModal) return;
    setBusyKey(confirmModal);
    setFeedback(null);
    try {
      if (confirmModal === 'cancel') {
        const res = await cancelSubscription();
        setFeedback({ type: 'success', text: res.message || 'Auto-renewal cancelled.' });
      } else if (confirmModal === 'downgrade') {
        const res = await changePlan({ targetPlanId: 'free', confirmDowngrade: true });
        setFeedback({ type: 'success', text: res.message || 'Downgraded to Free plan.' });
      }
      setConfirmModal(null);
      await loadAll();
      await refreshSubscription?.();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Subscription update failed.',
      });
    } finally {
      setBusyKey('');
    }
  };

  const currentStatus = sub?.status || 'active';
  const currentBadge = STATUS_BADGE[currentStatus] || STATUS_BADGE.active;
  const isPaidActive = sub?.planId && sub.planId !== 'free' && ['active', 'trialing'].includes(sub.status);

  return (
    <DashboardLayout rightSidebar={false} showFab={false}>
      <div className="flex flex-col gap-6 pb-12 max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-black tracking-tight text-[#171326] dark:text-white">
              Billing &amp; Subscriptions
            </h1>
            <p className="text-sm text-[#6B667A] dark:text-fintech-muted mt-1">
              Manage your CoinKeeper LK plan, PayHere payments, invoices, and recorded legal consents.
            </p>
          </div>

          {gateway && (
            <div className="flex items-center gap-3">
              <MotionIllustration
                src="/assets/illustrations/payment-wallet.png"
                alt="PayHere payment wallet"
                preset="wallet"
                glow="cyan"
                lazy={false}
                className="hidden sm:inline-flex h-16 w-24 shrink-0"
              />
              <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white border border-[#E8E5F0] text-[#6B667A] dark:bg-white/5 dark:border-white/10 dark:text-slate-300">
                <CreditCard size={14} className="text-[#6D4AFF] dark:text-fintech-accent" />
                PayHere ({gateway.mode} · {gateway.configured ? 'Configured' : 'Merchant Pending Config'})
              </div>
            </div>
          )}
        </div>

        {/* Complete Paid Checkout Intent Banner after Email Verification */}
        {checkoutIntentPlan && ['pro', 'premium'].includes(checkoutIntentPlan) && sub?.planId !== checkoutIntentPlan && (
          <div className="rounded-2xl border border-[#6D4AFF]/30 bg-[#F0EBFF]/70 dark:bg-fintech-primary/15 dark:border-fintech-primary/35 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-sm font-black text-[#171326] dark:text-white flex items-center gap-2">
                <Sparkles size={16} className="text-[#6D4AFF] dark:text-yellow-400" />
                Complete Checkout for {checkoutIntentPlan.toUpperCase()} ({checkoutIntentCycle})
              </p>
              <p className="text-xs text-[#6B667A] dark:text-slate-300">
                Your email is verified. Your account stays on Free until PayHere verifies your payment settlement.
              </p>
            </div>
            <button
              type="button"
              onClick={() => startPayHereCheckout(checkoutIntentPlan, checkoutIntentCycle, checkoutIntentMode)}
              disabled={busyKey === checkoutIntentPlan}
              className="px-5 py-2.5 rounded-xl text-xs font-bold bg-[#6D4AFF] hover:bg-[#5B38EB] text-white dark:bg-yellow-400 dark:text-slate-950 transition-colors shrink-0 disabled:opacity-60"
            >
              {busyKey === checkoutIntentPlan ? 'Preparing Checkout...' : `Proceed to PayHere (${checkoutIntentPlan.toUpperCase()})`}
            </button>
          </div>
        )}

        {feedback && (
          <div
            className={`px-4 py-3 rounded-2xl text-xs font-semibold border flex items-start gap-2.5 ${
              feedback.type === 'success'
                ? 'bg-[#F0FDF4] text-[#16A34A] border-[#16A34A]/20 dark:bg-emerald-500/15 dark:text-emerald-300'
                : feedback.type === 'warning'
                  ? 'bg-amber-50 text-amber-800 border-amber-300/60 dark:bg-amber-500/15 dark:text-amber-300'
                  : 'bg-[#FEF2F2] text-[#DC2626] border-[#DC2626]/20 dark:bg-red-500/15 dark:text-red-300'
            }`}
          >
            <ShieldAlert size={16} className="shrink-0 mt-0.5" />
            <span>{feedback.text}</span>
          </div>
        )}

        {/* Current Subscription Overview */}
        <div className="glass-card rounded-3xl p-6 grid gap-5 md:grid-cols-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#6B667A] dark:text-fintech-muted">
              Current Plan
            </p>
            <p className="text-2xl font-black text-[#171326] dark:text-white mt-1">
              {sub?.planName || 'Free'}
            </p>
            <span className={`mt-2 inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-bold border uppercase ${currentBadge}`}>
              {currentStatus}
            </span>
          </div>

          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#6B667A] dark:text-fintech-muted">
              Billing Cycle
            </p>
            <p className="text-lg font-bold text-[#171326] dark:text-white mt-1 capitalize">
              {sub?.billingCycle || 'None (Free Tier)'}
            </p>
            <p className="text-xs text-[#6B667A] dark:text-slate-400 mt-1">
              {sub?.subscription?.paymentMode === 'recurring' ? 'Recurring auto-renew' : 'One-time / Manual'}
            </p>
          </div>

          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#6B667A] dark:text-fintech-muted">
              Next Renewal / Expiry
            </p>
            <p className="text-lg font-bold text-[#171326] dark:text-white mt-1">
              {sub?.currentPeriodEnd ? new Date(sub.currentPeriodEnd).toLocaleDateString() : 'No Expiry'}
            </p>
            <p className="text-xs text-[#6B667A] dark:text-slate-400 mt-1">
              Limits: {sub?.limits?.maxBudgets ?? 'Unlimited'} budgets · {sub?.limits?.maxGoals ?? 'Unlimited'} goals
            </p>
          </div>

          <div className="flex flex-col justify-center gap-2">
            {isPaidActive && sub?.subscription?.autoRenew && !sub?.subscription?.cancelAtPeriodEnd && (
              <button
                type="button"
                onClick={() => setConfirmModal('cancel')}
                className="w-full py-2 px-4 rounded-xl text-xs font-bold bg-[#FEF2F2] text-[#DC2626] hover:bg-[#DC2626] hover:text-white dark:bg-red-500/15 dark:text-red-300 transition-colors"
              >
                Cancel Auto-Renewal
              </button>
            )}
            {sub?.planId && sub.planId !== 'free' && (
              <button
                type="button"
                onClick={() => setConfirmModal('downgrade')}
                className="w-full py-2 px-4 rounded-xl text-xs font-bold border border-[#E8E5F0] dark:border-white/10 text-[#6B667A] hover:text-[#171326] dark:text-slate-300"
              >
                Downgrade to Free
              </button>
            )}
            {sub?.planId === 'free' && (
              <a
                href="#available-plans"
                className="w-full py-2.5 px-4 rounded-xl text-xs font-bold text-center bg-[#6D4AFF] text-white dark:bg-yellow-400 dark:text-slate-950"
              >
                Compare Paid Plans
              </a>
            )}
          </div>
        </div>

        {/* Plans Upgrade / Switcher */}
        <div id="available-plans" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-[#171326] dark:text-white">Available Plans</h2>
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-full border border-[#E8E5F0] dark:border-white/10 bg-white dark:bg-white/5 p-1 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setYearly(false)}
                  className={`px-3.5 py-1 rounded-full transition ${!yearly ? 'bg-[#6D4AFF] text-white dark:bg-yellow-400 dark:text-slate-950' : 'text-[#6B667A]'}`}
                >
                  Monthly
                </button>
                <button
                  type="button"
                  onClick={() => setYearly(true)}
                  className={`px-3.5 py-1 rounded-full transition ${yearly ? 'bg-[#6D4AFF] text-white dark:bg-yellow-400 dark:text-slate-950' : 'text-[#6B667A]'}`}
                >
                  Yearly
                </button>
              </div>
              <div className="inline-flex rounded-full border border-[#E8E5F0] dark:border-white/10 bg-white dark:bg-white/5 p-1 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setPaymentMode('one_time')}
                  className={`px-3 py-1 rounded-full transition ${paymentMode === 'one_time' ? 'bg-[#F0EBFF] text-[#6D4AFF] dark:bg-white/15 dark:text-white' : 'text-[#6B667A]'}`}
                >
                  One-Time
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMode('recurring')}
                  className={`px-3 py-1 rounded-full transition ${paymentMode === 'recurring' ? 'bg-[#F0EBFF] text-[#6D4AFF] dark:bg-white/15 dark:text-white' : 'text-[#6B667A]'}`}
                >
                  Recurring
                </button>
              </div>
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            {plans.map((plan) => {
              const price = yearly ? plan.pricing.yearly : plan.pricing.monthly;
              const isCurrent = sub?.planId === plan.id && ['active', 'trialing'].includes(sub?.status);
              return (
                <div
                  key={plan.id}
                  className={`glass-card rounded-3xl p-6 flex flex-col justify-between gap-5 ${
                    plan.highlighted ? 'border-[#6D4AFF]/40 dark:border-yellow-400/40' : ''
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-black uppercase tracking-wider text-[#6D4AFF] dark:text-yellow-400">
                        {plan.name}
                      </span>
                      {isCurrent && (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#F0FDF4] text-[#16A34A] dark:bg-emerald-500/20 dark:text-emerald-300">
                          Current
                        </span>
                      )}
                    </div>
                    <p className="text-3xl font-black text-[#171326] dark:text-white">
                      {price === 0 ? 'Free' : `${plan.pricing.currency} ${Number(price).toLocaleString()}`}
                      {price > 0 && (
                        <span className="text-xs font-medium text-[#6B667A] dark:text-slate-400">
                          /{yearly ? 'yr' : 'mo'}
                        </span>
                      )}
                    </p>
                    <p className="text-xs text-[#6B667A] dark:text-slate-300">{plan.tagline}</p>

                    <ul className="space-y-2 pt-2">
                      {plan.features.map((f) => (
                        <li key={f} className="flex items-start gap-2 text-xs text-[#171326] dark:text-slate-200">
                          <Check size={14} className="text-[#16A34A] dark:text-lime-400 shrink-0 mt-0.5" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {plan.id === 'free' ? (
                    <button
                      type="button"
                      disabled={isCurrent}
                      onClick={() => setConfirmModal('downgrade')}
                      className="w-full py-2.5 rounded-xl text-xs font-bold border border-[#E8E5F0] dark:border-white/10 text-[#171326] dark:text-white disabled:opacity-50"
                    >
                      {isCurrent ? 'Active Plan' : 'Switch to Free'}
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={busyKey === plan.id}
                      onClick={() => startPayHereCheckout(plan.id)}
                      className="w-full py-2.5 rounded-xl text-xs font-bold bg-[#6D4AFF] hover:bg-[#5B38EB] text-white dark:bg-yellow-400 dark:hover:bg-yellow-300 dark:text-slate-950 transition-colors disabled:opacity-60"
                    >
                      {busyKey === plan.id
                        ? 'Starting PayHere...'
                        : isCurrent
                          ? `Renew ${plan.name}`
                          : `Pay & Upgrade to ${plan.name}`}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Payment History & Invoices */}
        <div className="glass-card rounded-3xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Receipt size={18} className="text-[#6D4AFF] dark:text-fintech-accent" />
            <h2 className="text-lg font-bold text-[#171326] dark:text-white">Payment &amp; Billing History</h2>
          </div>

          {loading ? (
            <div className="h-24 rounded-2xl bg-[#E8E5F0]/50 dark:bg-white/5 animate-pulse" />
          ) : history.transactions.length === 0 ? (
            <p className="text-xs text-[#6B667A] dark:text-slate-400">
              No payment orders recorded yet. Your Free plan has no charges.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E8E5F0] dark:border-white/10 text-[#6B667A] dark:text-slate-400">
                    <th className="py-2.5 pr-4">Order ID</th>
                    <th className="py-2.5 pr-4">Plan</th>
                    <th className="py-2.5 pr-4">Amount</th>
                    <th className="py-2.5 pr-4">Status</th>
                    <th className="py-2.5 pr-4">Gateway Ref</th>
                    <th className="py-2.5">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8E5F0]/60 dark:divide-white/5">
                  {history.transactions.map((tx) => (
                    <tr key={tx._id}>
                      <td className="py-3 pr-4 font-mono font-semibold text-[#171326] dark:text-white">
                        <Link to={`/payment/status?order_id=${encodeURIComponent(tx.orderId)}`} className="underline hover:text-[#6D4AFF]">
                          {tx.orderId}
                        </Link>
                      </td>
                      <td className="py-3 pr-4 capitalize text-[#171326] dark:text-slate-200">
                        {tx.planId} ({tx.billingCycle})
                      </td>
                      <td className="py-3 pr-4 font-bold text-[#171326] dark:text-white">
                        {tx.currency} {Number(tx.amount || 0).toLocaleString()}
                      </td>
                      <td className="py-3 pr-4">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-[#F8F7FF] dark:bg-white/10">
                          {tx.status} {tx.verified ? '· Verified' : ''}
                        </span>
                      </td>
                      <td className="py-3 pr-4 font-mono text-[#6B667A] dark:text-slate-400">
                        {tx.paymentId || '—'}
                      </td>
                      <td className="py-3 text-[#6B667A] dark:text-slate-400">
                        {new Date(tx.createdAt).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Legal Consents Audit for Transparency */}
        <div className="glass-card rounded-3xl p-6 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <FileCheck2 size={18} className="text-[#6D4AFF] dark:text-fintech-accent" />
              <h2 className="text-lg font-bold text-[#171326] dark:text-white">Recorded Policy Consents</h2>
            </div>
            <div className="flex gap-3 text-xs font-semibold">
              <Link to="/terms" className="text-[#6D4AFF] dark:text-yellow-400 underline">Terms &amp; Conditions</Link>
              <Link to="/privacy-policy" className="text-[#6D4AFF] dark:text-yellow-400 underline">Privacy Policy</Link>
              <Link to="/refund-policy" className="text-[#6D4AFF] dark:text-yellow-400 underline">Refund Policy</Link>
            </div>
          </div>

          {history.consents.length === 0 ? (
            <p className="text-xs text-[#6B667A] dark:text-slate-400">
              Legacy account created prior to explicit consent logging. Continued use is governed by the published Terms &amp; Privacy Policy.
            </p>
          ) : (
            <div className="space-y-2">
              {history.consents.slice(0, 5).map((c) => (
                <div
                  key={c._id}
                  className="flex flex-wrap items-center justify-between gap-2 text-xs rounded-xl border border-[#E8E5F0] dark:border-white/10 px-4 py-2.5 bg-white/60 dark:bg-white/[0.02]"
                >
                  <span className="font-semibold text-[#171326] dark:text-white">
                    Terms v{c.termsVersion} &amp; Privacy v{c.privacyVersion} ({c.source})
                  </span>
                  <span className="text-[#6B667A] dark:text-slate-400">
                    Accepted: {new Date(c.acceptedAt).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Custom Confirmation Modal (Cancel / Downgrade) */}
      {confirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-3xl bg-white dark:bg-fintech-card border border-[#E8E5F0] dark:border-white/10 p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400">
                <AlertTriangle size={20} />
                <h3 className="text-base font-bold text-[#171326] dark:text-white">
                  {confirmModal === 'cancel' ? 'Cancel Subscription Renewal?' : 'Downgrade to Free Plan?'}
                </h3>
              </div>
              <button type="button" onClick={() => setConfirmModal(null)} className="text-[#9691A3]">
                <X size={18} />
              </button>
            </div>
            <p className="text-xs text-[#6B667A] dark:text-slate-300 leading-relaxed">
              {confirmModal === 'cancel'
                ? 'Future PayHere automatic renewals will stop immediately. Paid features remain available until your current period end, and none of your transactions will ever be deleted.'
                : 'Your account will switch to the Free tier limits (15 budgets / 5 goals). All existing financial records remain safely stored.'}
            </p>
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setConfirmModal(null)}
                className="flex-1 py-2.5 rounded-xl text-xs font-bold border border-[#E8E5F0] dark:border-white/10 text-[#171326] dark:text-white"
              >
                Keep Current Plan
              </button>
              <button
                type="button"
                disabled={Boolean(busyKey)}
                onClick={handleConfirmAction}
                className="flex-1 py-2.5 rounded-xl text-xs font-bold bg-[#DC2626] hover:bg-red-700 text-white disabled:opacity-60"
              >
                {busyKey ? 'Processing...' : confirmModal === 'cancel' ? 'Confirm Cancel' : 'Confirm Downgrade'}
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
