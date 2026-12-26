import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../layouts/DashboardLayout';
import MotionIllustration from '../components/ui/MotionIllustration';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { getAnalytics } from '../services/analyticsService';
import { getBudgets } from '../services/budgetService';
import API from '../services/api';
import { formatCurrency, formatCompactCurrency } from '../utils/currency';
import { ArrowDown, ArrowUp, Target, Receipt, Wallet } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

export default function Dashboard() {
  const { user } = useAuth();
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const currency = user?.currency || 'LKR';

  const [summary, setSummary] = useState({
    totalIncome: 0,
    totalExpense: 0,
    totalBalance: 0,
    netSavings: 0
  });
  const [chartRange, setChartRange] = useState('M'); // 'M' = 30d daily/monthly, 'Y' = 1y monthly
  const [monthlyData, setMonthlyData] = useState([]);
  const [dailyData, setDailyData] = useState([]);
  const [yearlyMonthlyData, setYearlyMonthlyData] = useState([]);
  const [categories, setCategories] = useState([]);
  const [recentTx, setRecentTx] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [analytics, analyticsYear, txRes, budgetRes] = await Promise.all([
          getAnalytics('30d').catch(() => null),
          getAnalytics('1y').catch(() => null),
          API.get('/transactions?limit=5').catch(() => ({ data: { data: [] } })),
          getBudgets().catch(() => [])
        ]);
        
        if (analytics) {
          setSummary({
            totalIncome: analytics.summary?.totalIncome || 0,
            totalExpense: analytics.summary?.totalExpense || 0,
            totalBalance: (analytics.summary?.totalIncome || 0) - (analytics.summary?.totalExpense || 0),
            netSavings: analytics.summary?.netSavings || 0,
          });
          setCategories(analytics.categoryData || []);
          setMonthlyData(analytics.monthlyData || []);
          setDailyData(
            (analytics.dailyData || []).map((d) => ({
              ...d,
              label: new Date(d.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
            }))
          );
        }
        if (analyticsYear?.monthlyData) {
          setYearlyMonthlyData(analyticsYear.monthlyData);
        }
        const txArray = Array.isArray(txRes?.data)
          ? txRes.data
          : Array.isArray(txRes?.data?.data)
            ? txRes.data.data
            : [];
        setRecentTx(txArray);
        if (Array.isArray(budgetRes)) setBudgets(budgetRes);

      } catch (err) {
        console.error("Dashboard data fetch error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
    const onSynced = () => fetchData();
    window.addEventListener('coinkeeper:transactions-synced', onSynced);
    return () => window.removeEventListener('coinkeeper:transactions-synced', onSynced);
  }, []);

  const spendingChartData = chartRange === 'M'
    ? (dailyData.length > 0 ? dailyData : monthlyData)
    : (yearlyMonthlyData.length > 0 ? yearlyMonthlyData : monthlyData);
  const spendingXKey = chartRange === 'M' && dailyData.length > 0 ? 'label' : 'month';

  const COLORS = isDark
    ? ['#b2ff05', '#8b5cf6', '#06b6d4', '#f43f5e', '#f59e0b', '#10b981']
    : ['#6D4AFF', '#84CC16', '#FACC15', '#8B5CF6', '#DC2626', '#2563EB'];

  const tooltipStyle = isDark
    ? { backgroundColor: '#160d24', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: '#fff' }
    : { backgroundColor: '#FFFFFF', border: '1px solid #E8E5F0', borderRadius: '12px', color: '#171326', boxShadow: '0 8px 24px rgba(23,19,38,0.08)' };

  return (
    <DashboardLayout>
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#6D4AFF] dark:border-fintech-accent"></div>
        </div>
      ) : (
        <div className="flex flex-col gap-8 pb-12">
          
          <div className="flex justify-between items-end gap-4">
            <div>
              <p className="text-[#6B667A] dark:text-fintech-muted font-medium mb-1">
                Good morning{user?.fullName ? `, ${user.fullName.split(' ')[0]}` : ''}
              </p>
              <h1 className="text-3xl lg:text-4xl font-black tracking-tight text-[#171326] dark:text-white uppercase leading-none">
                Your Total<br/><span className="text-[#6D4AFF] dark:text-fintech-accent">Balance</span>
              </h1>
            </div>
            <MotionIllustration
              src="/assets/illustrations/analytics-dashboard.png"
              alt="Financial overview analytics"
              preset="analytics"
              glow="cyan"
              lazy={false}
              className="hidden sm:inline-flex h-20 w-32 md:h-24 md:w-40 shrink-0"
            />
          </div>

          {/* Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            
            {/* Balance Card */}
            <div className="col-span-1 md:col-span-2 rounded-3xl p-6 relative overflow-hidden bg-white dark:bg-gradient-to-br dark:from-fintech-card dark:to-[#23123b] border border-[#E8E5F0] dark:border-white/5 shadow-[0_8px_28px_rgba(23,19,38,0.05)] dark:shadow-2xl dark:shadow-fintech-primary/10">
              <div className="absolute top-0 right-0 w-32 h-32 bg-[#F0EBFF] dark:bg-fintech-primary/20 rounded-full blur-3xl -mr-10 -mt-10 pointer-events-none"></div>
              <div className="flex justify-between items-start gap-3 mb-4 relative z-10">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-xs font-semibold tracking-wider text-[#6B667A] dark:text-fintech-muted uppercase">Available Funds (30 Days)</p>
                    <span className="bg-[#F8F7FF] dark:bg-white/10 px-2.5 py-0.5 rounded-full border border-[#E8E5F0] dark:border-white/10 text-[11px] font-semibold text-[#6D4AFF] dark:text-white backdrop-blur-md">
                      {new Date().toLocaleString('default', { month: 'long', year: 'numeric' })}
                    </span>
                  </div>
                  <p className="text-3xl sm:text-4xl font-black mt-2 text-[#171326] dark:text-white break-words">
                    {formatCurrency(summary.totalBalance, currency, { minimumFractionDigits: 2 })}
                  </p>
                </div>
                <MotionIllustration
                  src="/assets/illustrations/dashboard-wallet.png"
                  alt="Dashboard financial wallet"
                  preset="wallet"
                  glow="violet"
                  lazy={false}
                  className="hidden sm:inline-flex h-20 w-32 md:h-24 md:w-36 shrink-0"
                />
              </div>
              
              <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-[#E8E5F0] dark:border-white/10 relative z-10">
                <div>
                  <p className="text-[10px] text-[#6B667A] dark:text-fintech-muted uppercase font-bold tracking-wider mb-1">Income</p>
                  <p className="text-xs sm:text-sm font-bold text-[#16A34A] dark:text-fintech-accent flex items-center gap-1">
                    <ArrowUp size={12} /> {formatCurrency(summary.totalIncome, currency)}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] text-[#6B667A] dark:text-fintech-muted uppercase font-bold tracking-wider mb-1">Expenses</p>
                  <p className="text-xs sm:text-sm font-bold text-[#DC2626] dark:text-red-400 flex items-center gap-1">
                    <ArrowDown size={12} /> {formatCurrency(summary.totalExpense, currency)}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] text-[#6B667A] dark:text-fintech-muted uppercase font-bold tracking-wider mb-1">Saved</p>
                  <p className="text-xs sm:text-sm font-bold text-[#6D4AFF] dark:text-white flex items-center gap-1">
                    <Wallet size={12} /> {formatCurrency(summary.netSavings, currency)}
                  </p>
                </div>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="glass-card p-5 flex flex-col justify-between">
              <div className="flex justify-between items-start">
                <div className="p-2 bg-[#ECFCCB] text-[#4D7C0F] dark:bg-fintech-accent/20 dark:text-fintech-accent rounded-xl">
                  <ArrowUp size={20} />
                </div>
                <span className="text-xs font-bold text-[#16A34A] bg-[#F0FDF4] dark:text-fintech-accent dark:bg-fintech-accent/10 px-2 py-1 rounded-lg">30d</span>
              </div>
              <div>
                <p className="text-xs text-[#6B667A] dark:text-fintech-muted font-bold tracking-wider uppercase mb-1">Total Income</p>
                <p className="text-2xl font-bold text-[#171326] dark:text-white">{formatCurrency(summary.totalIncome, currency)}</p>
              </div>
            </div>

            <div className="glass-card p-5 flex flex-col justify-between">
              <div className="flex justify-between items-start">
                <div className="p-2 bg-[#FEF2F2] text-[#DC2626] dark:bg-red-500/20 dark:text-red-400 rounded-xl">
                  <ArrowDown size={20} />
                </div>
                <span className="text-xs font-bold text-[#D97706] bg-[#FEF9C3] dark:text-red-400 dark:bg-red-400/10 px-2 py-1 rounded-lg">30d</span>
              </div>
              <div>
                <p className="text-xs text-[#6B667A] dark:text-fintech-muted font-bold tracking-wider uppercase mb-1">Total Expense</p>
                <p className="text-2xl font-bold text-[#171326] dark:text-white">{formatCurrency(summary.totalExpense, currency)}</p>
              </div>
            </div>
            
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Spending Chart */}
            <div className="lg:col-span-2 glass-card p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="font-bold tracking-widest text-sm uppercase text-[#6B667A] dark:text-slate-400">
                  Spending Overview ({chartRange === 'M' ? 'Last 30 Days' : 'Last 12 Months'})
                </h3>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setChartRange('M')}
                    className={`px-3 py-1 rounded-md text-xs font-bold transition-colors ${chartRange === 'M' ? 'bg-[#6D4AFF] text-white dark:bg-fintech-accent dark:text-fintech-dark' : 'text-[#6B667A] hover:bg-[#F8F7FF] dark:text-fintech-muted dark:hover:bg-white/5'}`}
                  >
                    M
                  </button>
                  <button
                    type="button"
                    onClick={() => setChartRange('Y')}
                    className={`px-3 py-1 rounded-md text-xs font-bold transition-colors ${chartRange === 'Y' ? 'bg-[#6D4AFF] text-white dark:bg-fintech-accent dark:text-fintech-dark' : 'text-[#6B667A] hover:bg-[#F8F7FF] dark:text-fintech-muted dark:hover:bg-white/5'}`}
                  >
                    Y
                  </button>
                </div>
              </div>
              <div className="h-64 w-full">
                {spendingChartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={spendingChartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor={isDark ? '#8b5cf6' : '#6D4AFF'} stopOpacity={isDark ? 0.55 : 0.25}/>
                          <stop offset="95%" stopColor={isDark ? '#8b5cf6' : '#6D4AFF'} stopOpacity={0.01}/>
                        </linearGradient>
                      </defs>
                      <XAxis dataKey={spendingXKey} axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: isDark ? '#8b8599' : '#6B667A' }} minTickGap={20} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: isDark ? '#8b8599' : '#6B667A' }} tickFormatter={(val) => formatCompactCurrency(val, currency)} />
                      <Tooltip 
                        contentStyle={tooltipStyle}
                        itemStyle={{ color: isDark ? '#fff' : '#171326' }}
                        formatter={(value) => [formatCurrency(value, currency), 'Expense']}
                      />
                      <Area type="monotone" dataKey="expense" stroke={isDark ? '#8b5cf6' : '#6D4AFF'} strokeWidth={3} fillOpacity={1} fill="url(#colorExpense)" />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-sm text-[#9691A3] dark:text-fintech-muted">No data available</div>
                )}
              </div>
            </div>

            {/* Expense Categories */}
            <div className="glass-card p-6 flex flex-col">
              <h3 className="font-bold tracking-widest text-sm uppercase text-[#6B667A] dark:text-slate-400 mb-6">Categories</h3>
              <div className="flex-1 flex flex-col justify-center relative">
                {categories.length > 0 ? (
                  <>
                    <div className="h-48 w-full mb-4">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={categories}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={80}
                            paddingAngle={5}
                            dataKey="amount"
                            stroke="none"
                          >
                            {categories.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color || COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip contentStyle={tooltipStyle} formatter={(val) => formatCurrency(val, currency)} />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="space-y-3">
                      {categories.slice(0, 3).map((cat, i) => (
                        <div key={cat._id || cat.name || i} className="flex justify-between items-center text-sm">
                          <div className="flex items-center gap-2 min-w-0">
                            <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: cat.color || COLORS[i % COLORS.length] }}></div>
                            <span className="text-[#6B667A] dark:text-slate-300 capitalize truncate">{cat.name}</span>
                          </div>
                          <span className="font-bold text-[#171326] dark:text-white shrink-0">{formatCurrency(cat.amount ?? cat.totalAmount ?? 0, currency)}</span>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="flex-1 flex items-center justify-center text-sm text-[#9691A3] dark:text-fintech-muted">No expenses yet</div>
                )}
              </div>
            </div>

          </div>

          {/* Bottom Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Recent Transactions */}
            <div className="glass-card p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="font-bold tracking-widest text-sm uppercase text-[#6B667A] dark:text-slate-400">Recent Activity</h3>
                <Link to="/transactions" className="text-xs font-bold text-[#6D4AFF] hover:text-[#8B5CF6] dark:text-fintech-primary dark:hover:text-fintech-accent transition-colors">View All</Link>
              </div>
              <div className="space-y-4">
                {recentTx.length > 0 ? recentTx.map(tx => (
                  <div key={tx._id} className="flex items-center justify-between p-3 bg-[#F8F7FF] border border-[#E8E5F0] hover:bg-[#F0EBFF]/60 dark:border-transparent dark:bg-white/5 rounded-2xl dark:hover:bg-white/10 transition-colors gap-3">
                    <div className="flex items-center gap-4 min-w-0">
                      <div className={`p-3 rounded-xl shrink-0 ${tx.type === 'income' ? 'bg-[#ECFCCB] text-[#16A34A] dark:bg-fintech-accent/20 dark:text-fintech-accent' : 'bg-[#F0EBFF] text-[#6D4AFF] dark:bg-fintech-primary/20 dark:text-fintech-primary'}`}>
                        {tx.type === 'income' ? <ArrowUp size={20} /> : <Receipt size={20} />}
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-[#171326] dark:text-white truncate">{tx.title}</p>
                        <p className="text-xs text-[#6B667A] dark:text-fintech-muted mt-0.5 truncate">{tx.category?.name || 'General'} • {new Date(tx.date).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <span className={`font-bold shrink-0 ${tx.type === 'income' ? 'text-[#16A34A] dark:text-fintech-accent' : 'text-[#171326] dark:text-white'}`}>
                      {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount, currency)}
                    </span>
                  </div>
                )) : (
                  <div className="flex flex-col items-center justify-center py-6 text-center">
                    <MotionIllustration
                      src="/assets/illustrations/empty-transactions.png"
                      alt="No recent transactions"
                      preset="empty"
                      glow="violet"
                      className="h-24 w-24 mb-2"
                    />
                    <p className="text-[#9691A3] dark:text-fintech-muted text-sm">No recent activity.</p>
                  </div>
                )}
              </div>
            </div>

            <div className="glass-card p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="font-bold tracking-widest text-sm uppercase text-[#6B667A] dark:text-slate-400">Your Budgets</h3>
                <Link to="/budgets" className="text-xs font-bold text-[#6D4AFF] hover:text-[#8B5CF6] dark:text-fintech-primary dark:hover:text-fintech-accent transition-colors">Manage</Link>
              </div>
              <div className="space-y-6">
                {budgets.length > 0 ? budgets.slice(0,3).map(b => (
                  <div key={b._id}>
                    <div className="flex justify-between items-center mb-2 gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <div className="p-1.5 bg-[#F0EBFF] dark:bg-white/10 rounded-lg shrink-0"><Target size={14} className="text-[#6D4AFF] dark:text-fintech-accent" /></div>
                        <span className="font-bold text-[#171326] dark:text-white text-sm capitalize truncate">{b.name}</span>
                      </div>
                      <span className="text-xs font-bold text-[#6B667A] dark:text-fintech-muted shrink-0">
                        {formatCurrency(b.spent, currency)} / {formatCurrency(b.limitAmount, currency)}
                      </span>
                    </div>
                    <div className="w-full bg-[#F0EBFF] dark:bg-white/5 rounded-full h-2 overflow-hidden">
                      <div 
                        className={`h-2 rounded-full ${b.spent >= b.limitAmount ? 'bg-[#DC2626]' : 'bg-[#6D4AFF] dark:bg-fintech-primary'}`} 
                        style={{ width: `${Math.min((b.spent / b.limitAmount) * 100, 100)}%` }}
                      ></div>
                    </div>
                  </div>
                )) : (
                  <div className="flex flex-col items-center justify-center py-6 text-center">
                    <div className="w-12 h-12 rounded-full bg-[#F8F7FF] border border-[#E8E5F0] dark:border-transparent dark:bg-white/5 flex items-center justify-center mb-3 text-[#6D4AFF] dark:text-fintech-muted">
                      <Target size={24} />
                    </div>
                    <p className="text-sm font-medium text-[#171326] dark:text-white mb-1">No Budgets Set</p>
                    <p className="text-xs text-[#6B667A] dark:text-fintech-muted">Create a budget to track spending.</p>
                  </div>
                )}
              </div>
            </div>

          </div>

        </div>
      )}
    </DashboardLayout>
  );
}
