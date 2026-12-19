import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Lock, Sparkles } from 'lucide-react';
import { getPlans } from '../../services/billingService';

export default function UpgradePrompt({
  title = 'Upgrade Required',
  message = 'This feature requires an active Pro or Premium plan.',
  requiredPlan = 'Pro',
  upgradeUrl = '/billing',
  onDismiss,
}) {
  const [plans, setPlans] = useState([]);

  useEffect(() => {
    let active = true;
    getPlans()
      .then((res) => {
        if (active && Array.isArray(res?.plans)) {
          setPlans(res.plans.filter((p) => p.id !== 'free'));
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="rounded-2xl border border-[#6D4AFF]/30 dark:border-yellow-400/30 bg-[#F8F7FF] dark:bg-fintech-primary/10 p-5 space-y-4 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-[#6D4AFF]/15 text-[#6D4AFF] dark:bg-yellow-400/20 dark:text-yellow-300 shrink-0">
            <Lock size={18} />
          </div>
          <div>
            <p className="text-sm font-black text-[#171326] dark:text-white flex items-center gap-2">
              {title}
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#FACC15] text-[#171326]">
                {requiredPlan}+
              </span>
            </p>
            <p className="text-xs text-[#6B667A] dark:text-slate-300 mt-1 leading-relaxed">
              {message}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            to={upgradeUrl}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-[#6D4AFF] hover:bg-[#5B38EB] text-white dark:bg-fintech-accent dark:hover:bg-fintech-accent/90 dark:text-fintech-dark transition-colors shadow-sm"
          >
            <Sparkles size={14} />
            Upgrade Plan
            <ArrowUpRight size={14} />
          </Link>
          {onDismiss && (
            <button
              type="button"
              onClick={onDismiss}
              className="px-3 py-2 rounded-xl text-xs font-semibold text-[#6B667A] hover:text-[#171326] dark:text-slate-400 dark:hover:text-white"
            >
              Dismiss
            </button>
          )}
        </div>
      </div>

      {plans.length > 0 && (
        <div className="grid sm:grid-cols-2 gap-3 pt-2 border-t border-[#E8E5F0] dark:border-white/10">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className="rounded-xl border border-[#E8E5F0] dark:border-white/10 bg-white dark:bg-slate-900/50 p-3 flex items-center justify-between gap-3"
            >
              <div>
                <p className="text-xs font-bold text-[#171326] dark:text-white">{plan.name}</p>
                <p className="text-[11px] text-[#6B667A] dark:text-slate-400">{plan.tagline}</p>
              </div>
              <div className="text-right shrink-0">
                <p className="text-xs font-black text-[#6D4AFF] dark:text-yellow-400">
                  {plan.pricing.currency} {Number(plan.pricing.monthly).toLocaleString()}/mo
                </p>
                <p className="text-[10px] text-[#9691A3]">
                  or {plan.pricing.currency} {Number(plan.pricing.yearly).toLocaleString()}/yr
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
