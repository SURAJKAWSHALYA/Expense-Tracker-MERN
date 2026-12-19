import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  RefreshCw,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import PublicPageLayout from '../../components/layout/PublicPageLayout';
import { useAuth } from '../../context/AuthContext';
import { getOrderStatus } from '../../services/billingService';

export default function PaymentStatus() {
  const { user, refreshSubscription } = useAuth();
  const [searchParams] = useSearchParams();
  const location = useLocation();

  const orderId = (searchParams.get('order_id') || '').trim();
  const pathHint = location.pathname.split('/').pop(); // status | success | pending | failed | cancelled

  const [loading, setLoading] = useState(Boolean(user && orderId));
  const [orderData, setOrderData] = useState(null);
  const [error, setError] = useState('');

  const fetchVerifiedStatus = useCallback(async () => {
    if (!user || !orderId) return;
    setLoading(true);
    setError('');
    try {
      const data = await getOrderStatus(orderId);
      setOrderData(data);
      if (data?.subscriptionStatus === 'active' || data?.paymentStatus === 'succeeded') {
        await refreshSubscription?.();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to verify payment status from server.');
    } finally {
      setLoading(false);
    }
  }, [user, orderId, refreshSubscription]);

  useEffect(() => {
    fetchVerifiedStatus();
  }, [fetchVerifiedStatus]);

  // Brief auto-refresh while waiting on PayHere IPN notification
  useEffect(() => {
    if (!user || !orderId) return undefined;
    if (orderData && orderData.paymentStatus !== 'pending') return undefined;

    let attempts = 0;
    const id = setInterval(() => {
      attempts += 1;
      if (attempts <= 5) {
        fetchVerifiedStatus();
      } else {
        clearInterval(id);
      }
    }, 4000);
    return () => clearInterval(id);
  }, [user, orderId, orderData, fetchVerifiedStatus]);

  // Determine display status strictly from server verification (never trust URL query/path for success)
  const resolvedStatus = (() => {
    if (orderData) {
      if (orderData.paymentStatus === 'succeeded' || orderData.subscriptionStatus === 'active') return 'success';
      if (orderData.paymentStatus === 'cancelled' || orderData.subscriptionStatus === 'cancelled') return 'cancelled';
      if (orderData.paymentStatus === 'failed' || orderData.paymentStatus === 'chargeback' || orderData.subscriptionStatus === 'failed') return 'failed';
      return 'pending';
    }
    if (pathHint === 'cancelled') return 'cancelled';
    if (pathHint === 'failed') return 'failed';
    // Even on /payment/success without verified backend record, NEVER claim success
    return 'pending';
  })();

  const loginRedirect = `/login?redirect=${encodeURIComponent(location.pathname + location.search)}`;

  const renderBadgeAndCopy = () => {
    if (resolvedStatus === 'success') {
      return {
        icon: <CheckCircle2 className="h-12 w-12 text-[#16A34A] dark:text-lime-400" />,
        bg: 'bg-[#F0FDF4] border-[#16A34A]/25 dark:bg-emerald-500/10 dark:border-emerald-500/30',
        title: 'Payment Verified & Plan Active',
        desc: `PayHere server verification completed. Your ${orderData?.planName || 'paid'} plan is now active.`,
      };
    }
    if (resolvedStatus === 'cancelled') {
      return {
        icon: <XCircle className="h-12 w-12 text-[#D97706] dark:text-amber-400" />,
        bg: 'bg-amber-50 border-amber-300/60 dark:bg-amber-500/10 dark:border-amber-500/30',
        title: 'Checkout Cancelled',
        desc: 'You cancelled checkout before payment completion. No charges were applied and your existing records remain safe.',
      };
    }
    if (resolvedStatus === 'failed') {
      return {
        icon: <ShieldAlert className="h-12 w-12 text-[#DC2626] dark:text-red-400" />,
        bg: 'bg-[#FEF2F2] border-[#DC2626]/25 dark:bg-red-500/10 dark:border-red-500/30',
        title: 'Payment Unsuccessful',
        desc: orderData?.failureReason || 'The payment could not be verified or settled. Your plan was not changed.',
      };
    }
    return {
      icon: <Clock className="h-12 w-12 text-[#6D4AFF] dark:text-yellow-400" />,
      bg: 'bg-[#F8F7FF] border-[#6D4AFF]/25 dark:bg-fintech-primary/10 dark:border-fintech-primary/30',
      title: 'Awaiting Backend Payment Verification',
      desc: 'CoinKeeper LK activates paid plans strictly after PayHere server webhook (notify_url) verification. Browser return URLs alone never grant paid access.',
    };
  };

  const view = renderBadgeAndCopy();

  return (
    <PublicPageLayout>
      <div className="mx-auto max-w-2xl px-6 py-8 space-y-6">
        <div className={`rounded-[28px] border p-8 text-center space-y-5 shadow-sm ${view.bg}`}>
          <div className="flex justify-center">{view.icon}</div>

          <div className="space-y-2">
            <h1 className="text-2xl sm:text-3xl font-black text-[#171326] dark:text-white">
              {view.title}
            </h1>
            <p className="text-sm text-[#6B667A] dark:text-slate-300 leading-relaxed max-w-lg mx-auto">
              {view.desc}
            </p>
          </div>

          {!user && (
            <div className="rounded-2xl bg-white/80 dark:bg-slate-900/60 border border-[#E8E5F0] dark:border-white/10 p-4 space-y-3">
              <p className="text-xs text-[#6B667A] dark:text-slate-300">
                Sign in to inspect your server-verified payment record and active plan status.
              </p>
              <Link
                to={loginRedirect}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-[#6D4AFF] text-white dark:bg-yellow-400 dark:text-slate-950"
              >
                Sign In to Verify Status <ArrowRight size={14} />
              </Link>
            </div>
          )}

          {error && (
            <div className="flex items-center justify-center gap-2 text-xs font-semibold text-[#DC2626] dark:text-red-400">
              <AlertCircle size={15} />
              <span>{error}</span>
            </div>
          )}

          {user && orderData && (
            <div className="rounded-2xl bg-white dark:bg-slate-900/60 border border-[#E8E5F0] dark:border-white/10 p-5 text-left text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-[#6B667A] dark:text-slate-400">Order ID</span>
                <span className="font-mono font-bold text-[#171326] dark:text-white">{orderData.orderId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6B667A] dark:text-slate-400">Plan &amp; Billing</span>
                <span className="font-bold text-[#171326] dark:text-white">
                  {orderData.planName} ({orderData.billingCycle})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6B667A] dark:text-slate-400">Amount</span>
                <span className="font-bold text-[#171326] dark:text-white">
                  {orderData.currency} {Number(orderData.amount || 0).toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6B667A] dark:text-slate-400">Verified Backend Status</span>
                <span className="font-bold uppercase text-[#6D4AFF] dark:text-yellow-400">
                  {orderData.paymentStatus}
                </span>
              </div>
              {orderData.payherePaymentId && (
                <div className="flex justify-between">
                  <span className="text-[#6B667A] dark:text-slate-400">PayHere Reference</span>
                  <span className="font-mono text-[#171326] dark:text-white">{orderData.payherePaymentId}</span>
                </div>
              )}
              {orderData.currentPeriodEnd && (
                <div className="flex justify-between">
                  <span className="text-[#6B667A] dark:text-slate-400">Valid Until</span>
                  <span className="font-semibold text-[#171326] dark:text-white">
                    {new Date(orderData.currentPeriodEnd).toLocaleDateString()}
                  </span>
                </div>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            {user && orderId && (
              <button
                type="button"
                onClick={fetchVerifiedStatus}
                disabled={loading}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold border border-[#E8E5F0] dark:border-white/10 bg-white dark:bg-slate-900/60 text-[#171326] dark:text-white hover:bg-[#F8F7FF] disabled:opacity-60"
              >
                <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
                {loading ? 'Checking...' : 'Refresh Status'}
              </button>
            )}
            <Link
              to={user ? '/billing' : '/pricing'}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-[#6D4AFF] hover:bg-[#5B38EB] text-white dark:bg-yellow-400 dark:text-slate-950 transition-colors"
            >
              {user ? 'Go to Billing & Plans' : 'Back to Pricing'}
            </Link>
            {user && (
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold border border-[#E8E5F0] dark:border-white/10 bg-white dark:bg-white/5 text-[#171326] dark:text-white"
              >
                Dashboard
              </Link>
            )}
          </div>
        </div>
      </div>
    </PublicPageLayout>
  );
}
