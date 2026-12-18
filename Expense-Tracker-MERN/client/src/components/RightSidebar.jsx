import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Shield } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getAnalytics } from '../services/analyticsService';
import { getBudgets } from '../services/budgetService';
import { getGoals } from '../services/goalService';
import { formatCurrency } from '../utils/currency';

export default function RightSidebar() {
  const { user } = useAuth();
  const currency = user?.currency || 'LKR';

  const [metrics, setMetrics] = useState({
    recordPct: 0,
    savedSharePct: 0,
    spendingSharePct: 0,
    goalProgressPct: 0,
    totalGoalSaved: 0,
    netSavings30d: 0,
    budgetUsedPct: 0,
    budgetRemaining: 0,
    budgetTotalLimit: 0,
  });

  useEffect(() => {
    let active = true;
    const loadSidebarStats = async () => {
      try {
        const [analytics, budgets, goals] = await Promise.all([
          getAnalytics('30d').catch(() => null),
          getBudgets().catch(() => []),
          getGoals().catch(() => []),
        ]);
        if (!active) return;

        const income = analytics?.summary?.totalIncome || 0;
        const expense = analytics?.summary?.totalExpense || 0;
        const netSavings = analytics?.summary?.netSavings || 0;

        // Share of monthly cash flow (Saved vs Spending) computed from live DB transactions
        const totalFlow = income > 0 ? income : Math.max(expense, 1);
        const rawSaved = income > 0 ? Math.max(0, Math.round((netSavings / totalFlow) * 100)) : 0;
        const rawSpend = income > 0 ? Math.min(100, Math.round((expense / totalFlow) * 100)) : (expense > 0 ? 100 : 0);

        const goalList = Array.isArray(goals) ? goals : [];
        const totalGoalTarget = goalList.reduce((sum, g) => sum + (g.targetAmount || 0), 0);
        const totalGoalSaved = goalList.reduce((sum, g) => sum + (g.currentAmount || 0), 0);
        const goalProgressPct = totalGoalTarget > 0 ? Math.min(100, Math.round((totalGoalSaved / totalGoalTarget) * 100)) : 0;

        const budgetList = Array.isArray(budgets) ? budgets : [];
        const budgetTotalLimit = budgetList.reduce((sum, b) => sum + (b.limitAmount || 0), 0);
        const budgetTotalSpent = budgetList.reduce((sum, b) => sum + (b.spent || 0), 0);
        const budgetRemaining = budgetTotalLimit - budgetTotalSpent;
        const budgetUsedPct = budgetTotalLimit > 0 ? Math.min(100, Math.round((budgetTotalSpent / budgetTotalLimit) * 100)) : 0;

        const recordPct = income > 0
          ? Math.max(0, Math.min(100, Math.round(analytics?.summary?.savingsRate || rawSaved)))
          : goalProgressPct;

        setMetrics({
          recordPct,
          savedSharePct: rawSaved,
          spendingSharePct: rawSpend,
          goalProgressPct,
          totalGoalSaved,
          netSavings30d: netSavings,
          budgetUsedPct,
          budgetRemaining,
          budgetTotalLimit,
        });
      } catch {
        // Keep clean zeros on request failure
      }
    };

    if (user) loadSidebarStats();
    return () => { active = false; };
  }, [user]);

  const recordCircumference = 2 * Math.PI * 56;
  const recordOffset = recordCircumference * (1 - metrics.recordPct / 100);

  const savingsCircumference = 2 * Math.PI * 28;
  const savingsOffset = savingsCircumference * (1 - metrics.goalProgressPct / 100);

  const budgetCircumference = 2 * Math.PI * 20;
  const budgetOffset = budgetCircumference * (1 - metrics.budgetUsedPct / 100);

  return (
    <div className="h-full w-full bg-white dark:bg-[#0f172a] border-l border-[#E8E5F0] dark:border-white/5 p-6 flex flex-col gap-6 overflow-y-auto custom-scrollbar transition-colors duration-300">
      
      {/* Financial Record */}
      <div className="bg-[#F8F7FF] dark:bg-[#1e1b4b] rounded-[24px] p-6 shadow-sm border border-[#E8E5F0] dark:border-white/5">
        <h3 className="text-sm font-semibold text-[#171326] dark:text-slate-200 mb-4 text-center">Financial record</h3>
        
        <div className="relative flex justify-center items-center mb-6">
          <svg className="w-32 h-32 transform -rotate-90">
            <circle cx="64" cy="64" r="56" className="stroke-[#E8E5F0] dark:stroke-indigo-950" strokeWidth="12" fill="none" />
            <circle
              cx="64"
              cy="64"
              r="56"
              className="stroke-[#6D4AFF] dark:stroke-yellow-400 transition-all duration-700"
              strokeWidth="12"
              fill="none"
              strokeDasharray={recordCircumference}
              strokeDashoffset={recordOffset}
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl font-bold text-[#171326] dark:text-white">{metrics.recordPct}%</span>
            <span className="text-[10px] text-[#6B667A] dark:text-indigo-200">Saved Rate</span>
          </div>
        </div>

        <div className="flex justify-between items-center text-xs text-[#6B667A] dark:text-indigo-200 px-2">
          <div className="flex flex-col items-center gap-1">
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 rounded-full bg-[#6D4AFF] dark:bg-indigo-400"></div>
              <span>Saved</span>
            </div>
            <span className="font-bold text-[#171326] dark:text-white">{metrics.savedSharePct}%</span>
          </div>
          <div className="h-8 w-px bg-[#E8E5F0] dark:bg-indigo-900/50"></div>
          <div className="flex flex-col items-center gap-1">
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 rounded-full bg-[#FACC15] dark:bg-yellow-400"></div>
              <span>Spending</span>
            </div>
            <span className="font-bold text-[#171326] dark:text-white">{metrics.spendingSharePct}%</span>
          </div>
        </div>
        
        <Link to="/expenses" className="block text-center w-full mt-6 py-2 bg-[#F0EBFF] hover:bg-[#E5DCFF] dark:bg-indigo-900/30 dark:hover:bg-indigo-900/50 text-[#6D4AFF] dark:text-yellow-400 text-xs font-semibold rounded-xl transition-colors">
          View all Record
        </Link>
      </div>

      {/* Total Savings */}
      <div className="bg-[#F8F7FF] dark:bg-[#1e1b4b] rounded-[24px] p-6 shadow-sm border border-[#E8E5F0] dark:border-white/5 flex items-center gap-4">
        <div className="relative shrink-0">
          <svg className="w-16 h-16 transform -rotate-90">
            <circle cx="32" cy="32" r="28" className="stroke-[#E8E5F0] dark:stroke-indigo-950" strokeWidth="6" fill="none" />
            <circle
              cx="32"
              cy="32"
              r="28"
              className="stroke-[#84CC16] dark:stroke-white transition-all duration-700"
              strokeWidth="6"
              fill="none"
              strokeDasharray={savingsCircumference}
              strokeDashoffset={savingsOffset}
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-sm font-bold text-[#171326] dark:text-white">{metrics.goalProgressPct}%</span>
          </div>
        </div>
        <div className="min-w-0">
          <h4 className="text-sm font-bold text-[#171326] dark:text-white">Total Savings</h4>
          <p className="text-[10px] text-[#6B667A] dark:text-indigo-200 mt-1">
            Goals: {formatCurrency(metrics.totalGoalSaved, currency)}
          </p>
          <p className="text-[10px] font-medium text-[#6B667A] dark:text-slate-300 mt-1.5 leading-tight">
            30-day net savings: {formatCurrency(metrics.netSavings30d, currency)}
          </p>
        </div>
      </div>

      {/* Monthly Goal */}
      <div className="bg-[#F8F7FF] dark:bg-[#1e1b4b] rounded-[24px] p-6 shadow-sm border border-[#E8E5F0] dark:border-white/5">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h4 className="text-sm font-bold text-[#171326] dark:text-white">Monthly goal</h4>
            <p className="text-[10px] text-[#6B667A] dark:text-indigo-200">Monthly budget usage</p>
          </div>
          <div className="relative shrink-0">
            <svg className="w-12 h-12 transform -rotate-90">
              <circle cx="24" cy="24" r="20" className="stroke-[#E8E5F0] dark:stroke-indigo-950" strokeWidth="5" fill="none" />
              <circle
                cx="24"
                cy="24"
                r="20"
                className="stroke-[#DC2626] dark:stroke-rose-400 transition-all duration-700"
                strokeWidth="5"
                fill="none"
                strokeDasharray={budgetCircumference}
                strokeDashoffset={budgetOffset}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-xs font-bold text-[#171326] dark:text-white">{metrics.budgetUsedPct}%</span>
            </div>
          </div>
        </div>
        <p className="text-[11px] font-medium text-[#6B667A] dark:text-slate-300 text-center">
          {metrics.budgetTotalLimit > 0
            ? metrics.budgetRemaining >= 0
              ? `${formatCurrency(metrics.budgetRemaining, currency)} left of ${formatCurrency(metrics.budgetTotalLimit, currency)} limit`
              : `Over monthly limit by ${formatCurrency(Math.abs(metrics.budgetRemaining), currency)}`
            : 'No monthly budgets configured yet'}
        </p>
      </div>

      {/* Upgrade Banner */}
      <div className="bg-gradient-to-br from-[#6D4AFF] to-[#8B5CF6] dark:from-[#0f172a] dark:to-[#020617] rounded-[24px] p-6 shadow-md shadow-[#6D4AFF]/20 dark:shadow-md border border-[#6D4AFF]/20 dark:border-indigo-800/50 flex flex-col items-center text-center mt-auto">
        <div className="w-12 h-12 bg-white/15 dark:bg-white/10 rounded-full flex items-center justify-center mb-4">
          <Shield className="text-[#FACC15] dark:text-yellow-400" size={24} />
        </div>
        <h4 className="text-lg font-bold text-white mb-2">Smart Financial<br />Control</h4>
        <p className="text-xs text-[#F0EBFF] dark:text-indigo-200 mb-6">Explore analytics, budgets, and savings goals</p>
        <Link to="/analytics" className="px-6 py-2 bg-[#FACC15] hover:bg-yellow-300 text-[#171326] dark:bg-yellow-400 dark:hover:bg-yellow-500 dark:text-slate-900 text-xs font-bold rounded-full transition-colors shadow-lg shadow-[#FACC15]/25 dark:shadow-yellow-400/20 inline-block text-center">
          View Analytics
        </Link>
      </div>
      
    </div>
  );
}
