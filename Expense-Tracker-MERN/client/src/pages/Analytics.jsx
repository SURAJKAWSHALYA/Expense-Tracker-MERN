import React, { useState, useEffect } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import MotionIllustration from '../components/ui/MotionIllustration';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { getAnalytics, getProAnalyticsReport } from '../services/analyticsService';
import UpgradePrompt from '../components/ui/UpgradePrompt';
import { getCategories } from '../services/categoryService';
import { getTransactions } from '../services/transactionService';
import { formatCurrency, formatCompactCurrency } from '../utils/currency';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  Calendar,
  Lightbulb,
  Download,
  Printer,
  FileSpreadsheet,
} from 'lucide-react';

const REPORT_TABS = [
  { id: 'overview', label: 'All Reports' },
  { id: 'monthly', label: 'Monthly' },
  { id: 'yearly', label: 'Yearly' },
  { id: 'income', label: 'Income' },
  { id: 'expense', label: 'Expenses' },
  { id: 'category', label: 'Categories' },
  { id: 'savings', label: 'Savings' },
  { id: 'budget', label: 'Budget Performance' },
];

const MONTHS = [
  { value: 'all', label: 'All Months' },
  { value: '1', label: 'January' },
  { value: '2', label: 'February' },
  { value: '3', label: 'March' },
  { value: '4', label: 'April' },
  { value: '5', label: 'May' },
  { value: '6', label: 'June' },
  { value: '7', label: 'July' },
  { value: '8', label: 'August' },
  { value: '9', label: 'September' },
  { value: '10', label: 'October' },
  { value: '11', label: 'November' },
  { value: '12', label: 'December' },
];

function csvEscape(v) {
  return `"${String(v ?? '').replace(/"/g, '""')}"`;
}

function downloadCsv(filename, lines) {
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export default function Analytics() {
  const { user } = useAuth();
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const currency = user?.currency || 'LKR';
  const isDemo = Boolean(user?.isDemo || user?.accountType === 'demo');

  const [reportTab, setReportTab] = useState('overview');
  const [timeRange, setTimeRange] = useState('30d');
  const [year, setYear] = useState('all');
  const [month, setMonth] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [txTypeFilter, setTxTypeFilter] = useState('all');

  const [categoriesList, setCategoriesList] = useState([]);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [exportingTx, setExportingTx] = useState(false);
  const [upgradeGate, setUpgradeGate] = useState(null);

  const PRO_TABS = new Set(['monthly', 'yearly', 'budget', 'savings']);

  useEffect(() => {
    getCategories().then(setCategoriesList).catch(() => {});
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setUpgradeGate(null);
      try {
        const fetcher = PRO_TABS.has(reportTab) ? getProAnalyticsReport : getAnalytics;
        const result = await fetcher({
          timeRange,
          year,
          month,
          category: categoryFilter,
          type: txTypeFilter,
        });
        setData(result);
      } catch (err) {
        if (err.response?.status === 403 && err.response?.data?.code === 'UPGRADE_REQUIRED') {
          setUpgradeGate(err.response.data);
        } else {
          console.error('Failed to load analytics:', err);
        }
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [reportTab, timeRange, year, month, categoryFilter, txTypeFilter]);

  const ranges = [
    { value: '7d', label: '7 Days' },
    { value: '30d', label: '30 Days' },
    { value: '3m', label: '3 Months' },
    { value: '6m', label: '6 Months' },
    { value: '1y', label: '1 Year' },
    { value: 'all', label: 'All Time' },
  ];

  const axisStroke = isDark ? '#ffffff50' : '#6B667A';
  const gridStroke = isDark ? '#ffffff10' : '#E8E5F0';
  const tooltipStyle = isDark
    ? { backgroundColor: '#160d24', border: '1px solid #ffffff10', borderRadius: '12px', color: '#fff' }
    : { backgroundColor: '#FFFFFF', border: '1px solid #E8E5F0', borderRadius: '12px', color: '#171326', boxShadow: '0 8px 24px rgba(23,19,38,0.08)' };

  const showBlock = (section) => reportTab === 'overview' || reportTab === section;

  const handleDownloadCsvReport = () => {
    if (!data) return;
    const rows = [
      ['CoinKeeper LK Financial Report', `Range: ${timeRange}`].map(csvEscape).join(','),
      ['Total Income', data.summary.totalIncome].map(csvEscape).join(','),
      ['Total Expenses', data.summary.totalExpense].map(csvEscape).join(','),
      ['Net Savings', data.summary.netSavings].map(csvEscape).join(','),
      ['Savings Rate (%)', data.summary.savingsRate].map(csvEscape).join(','),
      ['Avg Daily Spend', Number(data.summary.avgDailySpending || 0).toFixed(2)].map(csvEscape).join(','),
      '',
      ['Monthly Report', 'Income', 'Expense', 'Net Savings'].map(csvEscape).join(','),
      ...(data.monthlyData || []).map((m) => [m.month, m.income, m.expense, m.netSavings ?? (m.income - m.expense)].map(csvEscape).join(',')),
      '',
      ['Category Report', 'Amount', 'Transactions'].map(csvEscape).join(','),
      ...(data.categoryData || []).map((c) => [c.name, c.amount, c.count].map(csvEscape).join(',')),
      '',
      ['Budget Performance', 'Category', 'Limit', 'Spent', 'Remaining', 'Status'].map(csvEscape).join(','),
      ...(data.budgetPerformance || []).map((b) => [b.name, b.categoryName, b.limitAmount, b.spent, b.remaining, b.status].map(csvEscape).join(',')),
    ];
    downloadCsv(`coinkeeper-analytics-report-${new Date().toISOString().slice(0, 10)}.csv`, rows);
  };

  const handleExportFilteredTransactions = async () => {
    setExportingTx(true);
    try {
      const res = await getTransactions({
        limit: 1000,
        type: txTypeFilter === 'all' ? 'All' : txTypeFilter,
        category: categoryFilter === 'all' ? 'All' : categoryFilter,
      });
      const txs = res?.data || [];
      const rows = [
        ['Date', 'Title', 'Type', 'Category', 'Amount', 'Currency', 'Payment Method', 'Status'].map(csvEscape).join(','),
        ...txs.map((t) =>
          [
            new Date(t.date).toISOString().slice(0, 10),
            t.title,
            t.type,
            t.category?.name || 'General',
            t.amount,
            currency,
            t.paymentMethod || '',
            t.status || 'completed',
          ]
            .map(csvEscape)
            .join(',')
        ),
      ];
      downloadCsv(`coinkeeper-filtered-transactions-${new Date().toISOString().slice(0, 10)}.csv`, rows);
    } catch (err) {
      console.error('Failed to export transactions:', err);
    } finally {
      setExportingTx(false);
    }
  };

  const incomeVsExpensePie = data
    ? [
        { name: 'Total Income', value: data.summary.totalIncome || 0, color: isDark ? '#b2ff05' : '#16A34A' },
        { name: 'Total Expenses', value: data.summary.totalExpense || 0, color: '#F43F5E' },
      ].filter((x) => x.value > 0)
    : [];

  return (
    <DashboardLayout>
      <div className="flex flex-col gap-6 pb-12">
        {/* Header + Export Controls */}
        <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4">
          <div className="flex items-center gap-4">
            <MotionIllustration
              src="/assets/illustrations/analytics-dashboard.png"
              alt="Analytics dashboard illustration"
              preset="analytics"
              glow="cyan"
              lazy={false}
              className="hidden sm:inline-flex h-16 w-28 md:h-20 md:w-32 shrink-0"
            />
            <div>
              <h1 className="text-3xl font-black tracking-tight text-[#171326] dark:text-white">
                Analytics &amp; Financial Reports
              </h1>
              <p className="text-[#6B667A] dark:text-fintech-muted mt-1">
                Interactive reports, multi-chart insights, and exportable financial statements.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 print:hidden">
            <button
              type="button"
              onClick={handleDownloadCsvReport}
              disabled={!data}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-[#6D4AFF] hover:bg-[#5B38EB] text-white dark:bg-fintech-primary dark:hover:bg-fintech-primary/90 transition-colors disabled:opacity-50"
            >
              <Download size={14} />
              Download CSV Report
            </button>
            <button
              type="button"
              onClick={handleExportFilteredTransactions}
              disabled={exportingTx}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-white border border-[#E8E5F0] text-[#171326] hover:bg-[#F8F7FF] dark:bg-white/5 dark:border-white/10 dark:text-white dark:hover:bg-white/10 transition-colors disabled:opacity-50"
            >
              <FileSpreadsheet size={14} />
              {exportingTx ? 'Exporting...' : 'Export Transactions'}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-white border border-[#E8E5F0] text-[#171326] hover:bg-[#F8F7FF] dark:bg-white/5 dark:border-white/10 dark:text-white dark:hover:bg-white/10 transition-colors"
            >
              <Printer size={14} />
              Print Report
            </button>
          </div>
        </div>

        {/* Date Range Pills + Advanced Report Filters */}
        <div className="glass-card p-4 rounded-2xl space-y-4 print:hidden">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex bg-[#F5F6FA] dark:bg-white/5 rounded-xl p-1 overflow-x-auto">
              {ranges.map((range) => (
                <button
                  key={range.value}
                  onClick={() => {
                    setYear('all');
                    setMonth('all');
                    setTimeRange(range.value);
                  }}
                  className={`px-3.5 py-2 text-xs font-bold rounded-lg transition-colors whitespace-nowrap ${
                    year === 'all' && timeRange === range.value
                      ? 'bg-[#6D4AFF] dark:bg-fintech-primary text-white shadow'
                      : 'text-[#6B667A] hover:text-[#6D4AFF] dark:text-fintech-muted dark:hover:text-white'
                  }`}
                >
                  {range.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <select
                aria-label="Filter by Year"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                className="bg-white border border-[#E8E5F0] text-[#171326] dark:bg-white/5 dark:border-white/10 dark:text-white rounded-xl px-3 py-2 text-xs font-semibold"
              >
                <option value="all" className="bg-white text-[#171326] dark:bg-[#160d24] dark:text-white">All Years</option>
                {(data?.availableYears || [new Date().getFullYear()]).map((yr) => (
                  <option key={yr} value={String(yr)} className="bg-white text-[#171326] dark:bg-[#160d24] dark:text-white">
                    {yr}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by Month"
                value={month}
                disabled={year === 'all'}
                onChange={(e) => setMonth(e.target.value)}
                className="bg-white border border-[#E8E5F0] text-[#171326] dark:bg-white/5 dark:border-white/10 dark:text-white rounded-xl px-3 py-2 text-xs font-semibold disabled:opacity-50"
              >
                {MONTHS.map((m) => (
                  <option key={m.value} value={m.value} className="bg-white text-[#171326] dark:bg-[#160d24] dark:text-white">
                    {m.label}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by Category"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="bg-white border border-[#E8E5F0] text-[#171326] dark:bg-white/5 dark:border-white/10 dark:text-white rounded-xl px-3 py-2 text-xs font-semibold"
              >
                <option value="all" className="bg-white text-[#171326] dark:bg-[#160d24] dark:text-white">All Categories</option>
                {categoriesList.map((c) => (
                  <option key={c._id} value={c._id} className="bg-white text-[#171326] dark:bg-[#160d24] dark:text-white">
                    {c.name}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by Type"
                value={txTypeFilter}
                onChange={(e) => setTxTypeFilter(e.target.value)}
                className="bg-white border border-[#E8E5F0] text-[#171326] dark:bg-white/5 dark:border-white/10 dark:text-white rounded-xl px-3 py-2 text-xs font-semibold"
              >
                <option value="all" className="bg-white text-[#171326] dark:bg-[#160d24] dark:text-white">All Types</option>
                <option value="income" className="bg-white text-[#171326] dark:bg-[#160d24] dark:text-white">Income Only</option>
                <option value="expense" className="bg-white text-[#171326] dark:bg-[#160d24] dark:text-white">Expense Only</option>
              </select>
            </div>
          </div>

          {/* 7 Report View Tabs */}
          <div className="flex flex-wrap gap-2 pt-2 border-t border-[#E8E5F0] dark:border-white/5">
            {REPORT_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setReportTab(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  reportTab === tab.id
                    ? 'bg-[#F0EBFF] text-[#6D4AFF] dark:bg-fintech-accent dark:text-fintech-dark'
                    : 'text-[#6B667A] hover:text-[#171326] dark:text-fintech-muted dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {upgradeGate ? (
          <UpgradePrompt
            title="Pro Financial Report"
            message={upgradeGate.message}
            requiredPlan={upgradeGate.requiredPlan || 'Pro'}
            upgradeUrl={upgradeGate.upgradeUrl || '/billing'}
            onDismiss={() => {
              setUpgradeGate(null);
              setReportTab('overview');
            }}
          />
        ) : loading || !data ? (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-32 bg-[#E8E5F0]/70 dark:bg-white/5 rounded-2xl animate-pulse" />
            ))}
            <div className="col-span-full h-80 bg-[#E8E5F0]/70 dark:bg-white/5 rounded-2xl animate-pulse" />
          </div>
        ) : (
          <>
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="glass-card p-5 rounded-2xl">
                <div className="flex justify-between items-start mb-2">
                  <p className="text-xs text-[#6B667A] dark:text-fintech-muted font-bold uppercase tracking-wider">Total Income</p>
                  <div className="p-1.5 rounded-lg bg-[#F0EBFF] text-[#6D4AFF] dark:bg-transparent dark:p-0 dark:text-fintech-accent">
                    <TrendingUp size={16} />
                  </div>
                </div>
                <p className="text-2xl font-black text-[#171326] dark:text-white">{formatCurrency(data.summary.totalIncome, currency)}</p>
              </div>
              <div className="glass-card p-5 rounded-2xl">
                <div className="flex justify-between items-start mb-2">
                  <p className="text-xs text-[#6B667A] dark:text-fintech-muted font-bold uppercase tracking-wider">Total Expenses</p>
                  <div className="p-1.5 rounded-lg bg-[#FEF2F2] text-[#DC2626] dark:bg-transparent dark:p-0 dark:text-red-400">
                    <TrendingDown size={16} />
                  </div>
                </div>
                <p className="text-2xl font-black text-[#171326] dark:text-white">{formatCurrency(data.summary.totalExpense, currency)}</p>
              </div>
              <div className="glass-card p-5 rounded-2xl">
                <div className="flex justify-between items-start mb-2">
                  <p className="text-xs text-[#6B667A] dark:text-fintech-muted font-bold uppercase tracking-wider">Net Savings</p>
                  <div className="p-1.5 rounded-lg bg-[#ECFCCB] text-[#4D7C0F] dark:bg-transparent dark:p-0 dark:text-fintech-primary">
                    <DollarSign size={16} />
                  </div>
                </div>
                <p className="text-2xl font-black text-[#171326] dark:text-white">{formatCurrency(data.summary.netSavings, currency)}</p>
                <p className="text-xs font-bold mt-1 text-[#6B667A] dark:text-slate-300">Rate: <span className="text-[#16A34A] dark:text-fintech-accent">{data.summary.savingsRate}%</span></p>
              </div>
              <div className="glass-card p-5 rounded-2xl">
                <div className="flex justify-between items-start mb-2">
                  <p className="text-xs text-[#6B667A] dark:text-fintech-muted font-bold uppercase tracking-wider">Avg Daily Spend</p>
                  <div className="p-1.5 rounded-lg bg-[#FEF9C3] text-[#D97706] dark:bg-transparent dark:p-0 dark:text-fintech-muted">
                    <Calendar size={16} />
                  </div>
                </div>
                <p className="text-2xl font-black text-[#171326] dark:text-white">{formatCurrency(data.summary.avgDailySpending, currency, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
              </div>
            </div>

            {/* Smart Insights */}
            {data.insights.length > 0 && reportTab === 'overview' && (
              <div className="glass-card p-5 rounded-2xl bg-[#F8F7FF] dark:bg-fintech-primary/5 border border-[#E8E5F0] dark:border-fintech-primary/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2">
                      <Lightbulb size={20} className="text-[#D97706] dark:text-fintech-accent" />
                      <h3 className="font-bold text-[#171326] dark:text-white">Smart Insights &amp; Forecasts</h3>
                    </div>
                    {(data.summary?.isDemoAnalysis || isDemo) && (
                      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#FEF9C3] text-[#D97706] border border-[#D97706]/20 dark:bg-yellow-400/20 dark:text-yellow-300 dark:border-yellow-400/30">
                        Demo Analysis
                      </span>
                    )}
                  </div>
                  <ul className="space-y-2">
                    {data.insights.map((insight, idx) => (
                      <li key={idx} className="text-sm text-[#171326]/90 dark:text-slate-300 flex items-start gap-2">
                        <span className="text-[#6D4AFF] dark:text-fintech-primary mt-1">•</span> {insight}
                      </li>
                    ))}
                  </ul>
                </div>
                <MotionIllustration
                  src="/assets/illustrations/financial-insights.png"
                  alt="Financial insights 3D chart"
                  preset="analytics"
                  glow="amber"
                  className="hidden sm:inline-flex h-28 w-28 shrink-0"
                />
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* 1. Monthly Financial Report (Bar Chart) */}
              {(showBlock('monthly') || showBlock('expense')) && (
                <div className="glass-card p-5 rounded-2xl min-h-[350px] flex flex-col">
                  <h3 className="text-sm font-bold text-[#6B667A] dark:text-fintech-muted uppercase tracking-wider mb-6">
                    Monthly Income vs Expense (Bar Chart)
                  </h3>
                  <div className="flex-1 w-full min-h-[250px]">
                    {data.monthlyData.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={data.monthlyData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                          <XAxis dataKey="month" stroke={axisStroke} fontSize={12} tickLine={false} axisLine={false} />
                          <YAxis stroke={axisStroke} fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => formatCompactCurrency(v, currency)} />
                          <RechartsTooltip contentStyle={tooltipStyle} formatter={(value) => formatCurrency(value, currency)} />
                          <Legend iconType="circle" />
                          <Bar dataKey="income" name="Income" fill={isDark ? '#b2ff05' : '#6D4AFF'} radius={[4, 4, 0, 0]} maxBarSize={40} />
                          <Bar dataKey="expense" name="Expense" fill="#F43F5E" radius={[4, 4, 0, 0]} maxBarSize={40} />
                        </BarChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="flex h-full items-center justify-center text-[#9691A3] dark:text-fintech-muted">No data available</div>
                    )}
                  </div>
                </div>
              )}

              {/* 2. Category Distribution Report (Donut Chart) */}
              {(showBlock('category') || showBlock('expense')) && (
                <div className="glass-card p-5 rounded-2xl min-h-[350px] flex flex-col overflow-hidden">
                  {(() => {
                    const sortedCategories = [...(data.categoryData || [])].sort((a, b) => (b.amount || 0) - (a.amount || 0));
                    const totalCatAmount = sortedCategories.reduce((sum, item) => sum + (item.amount || 0), 0);

                    return (
                      <>
                        <div className="flex items-center justify-between gap-2 mb-4">
                          <h3 className="text-sm font-bold text-[#6B667A] dark:text-fintech-muted uppercase tracking-wider">
                            Category Distribution (Donut Chart)
                          </h3>
                          {sortedCategories.length > 0 && (
                            <span className="text-[11px] font-semibold text-[#6B667A] dark:text-slate-400">
                              {sortedCategories.length} categories
                            </span>
                          )}
                        </div>
                        {sortedCategories.length > 0 ? (
                          <div className="flex-1 flex flex-col sm:flex-row items-center gap-4 min-h-[250px] min-w-0">
                            <div className="w-full sm:w-[210px] h-[230px] shrink-0">
                              <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                  <Pie
                                    data={sortedCategories}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={58}
                                    outerRadius={88}
                                    paddingAngle={sortedCategories.length > 10 ? 2 : 5}
                                    dataKey="amount"
                                    nameKey="name"
                                    stroke="none"
                                  >
                                    {sortedCategories.map((entry, index) => (
                                      <Cell key={`cell-${entry.name || index}`} fill={entry.color || '#6D4AFF'} />
                                    ))}
                                  </Pie>
                                  <RechartsTooltip contentStyle={tooltipStyle} formatter={(value, name) => [formatCurrency(value, currency), name]} />
                                </PieChart>
                              </ResponsiveContainer>
                            </div>

                            <div className="w-full flex-1 min-w-0 max-h-[240px] overflow-y-auto custom-scrollbar pr-1.5 space-y-2">
                              {sortedCategories.map((entry, index) => {
                                const pct = totalCatAmount > 0 ? Math.round(((entry.amount || 0) / totalCatAmount) * 100) : 0;
                                return (
                                  <div
                                    key={entry.name || index}
                                    className="flex items-center justify-between gap-2.5 px-2.5 py-1.5 rounded-lg bg-[#F8F7FF]/80 dark:bg-white/[0.03] border border-[#E8E5F0]/70 dark:border-white/5"
                                  >
                                    <div className="flex items-center gap-2 min-w-0">
                                      <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: entry.color || '#6D4AFF' }} />
                                      <span className="text-xs font-medium text-[#171326] dark:text-white truncate">{entry.name}</span>
                                    </div>
                                    <div className="flex items-center gap-2 shrink-0 text-[11px] tabular-nums">
                                      <span className="font-semibold text-[#6B667A] dark:text-slate-300">{formatCurrency(entry.amount, currency)}</span>
                                      <span className="font-bold text-[#6D4AFF] dark:text-fintech-accent w-8 text-right">{pct}%</span>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        ) : (
                          <div className="flex-1 flex items-center justify-center min-h-[250px] text-[#9691A3] dark:text-fintech-muted">
                            No data available
                          </div>
                        )}
                      </>
                    );
                  })()}
                </div>
              )}

              {/* 3. Savings Trend Report (Line Chart) */}
              {(showBlock('savings') || showBlock('monthly')) && (
                <div className="glass-card p-5 rounded-2xl min-h-[350px] flex flex-col">
                  <h3 className="text-sm font-bold text-[#6B667A] dark:text-fintech-muted uppercase tracking-wider mb-6">
                    Net Savings Trend (Line Chart)
                  </h3>
                  <div className="flex-1 w-full min-h-[250px]">
                    {data.monthlyData.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={data.monthlyData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                          <XAxis dataKey="month" stroke={axisStroke} fontSize={12} tickLine={false} axisLine={false} />
                          <YAxis stroke={axisStroke} fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => formatCompactCurrency(v, currency)} />
                          <RechartsTooltip contentStyle={tooltipStyle} formatter={(value) => formatCurrency(value, currency)} />
                          <Line type="monotone" dataKey="netSavings" name="Net Savings" stroke={isDark ? '#b2ff05' : '#16A34A'} strokeWidth={3} dot={{ r: 4 }} />
                        </LineChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="flex h-full items-center justify-center text-[#9691A3] dark:text-fintech-muted">No data available</div>
                    )}
                  </div>
                </div>
              )}

              {/* 4. Income vs Expense Ratio & Sources (Pie Chart) */}
              {(showBlock('income') || showBlock('savings')) && (
                <div className="glass-card p-5 rounded-2xl min-h-[350px] flex flex-col">
                  <h3 className="text-sm font-bold text-[#6B667A] dark:text-fintech-muted uppercase tracking-wider mb-6">
                    Income vs Expense Split (Pie Chart)
                  </h3>
                  <div className="flex-1 w-full min-h-[250px]">
                    {incomeVsExpensePie.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie data={incomeVsExpensePie} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} stroke="none">
                            {incomeVsExpensePie.map((entry) => (
                              <Cell key={entry.name} fill={entry.color} />
                            ))}
                          </Pie>
                          <RechartsTooltip contentStyle={tooltipStyle} formatter={(value) => formatCurrency(value, currency)} />
                          <Legend />
                        </PieChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="flex h-full items-center justify-center text-[#9691A3] dark:text-fintech-muted">No data available</div>
                    )}
                  </div>
                </div>
              )}

              {/* 5. Daily Spending Trend (Area Chart) */}
              {(showBlock('expense') || reportTab === 'overview') && (
                <div className="glass-card p-5 rounded-2xl min-h-[350px] flex flex-col lg:col-span-2">
                  <h3 className="text-sm font-bold text-[#6B667A] dark:text-fintech-muted uppercase tracking-wider mb-6">
                    Daily Spending Trend (Area Chart)
                  </h3>
                  <div className="flex-1 w-full min-h-[250px]">
                    {data.dailyData.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={data.dailyData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                          <defs>
                            <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor={isDark ? '#8b5cf6' : '#F43F5E'} stopOpacity={isDark ? 0.55 : 0.25} />
                              <stop offset="95%" stopColor={isDark ? '#8b5cf6' : '#F43F5E'} stopOpacity={0} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                          <XAxis dataKey="date" stroke={axisStroke} fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => new Date(v).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} minTickGap={30} />
                          <YAxis stroke={axisStroke} fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => formatCompactCurrency(v, currency)} />
                          <RechartsTooltip contentStyle={tooltipStyle} labelFormatter={(v) => new Date(v).toLocaleDateString()} formatter={(value) => formatCurrency(value, currency)} />
                          <Area type="monotone" dataKey="expense" name="Expense" stroke={isDark ? '#8b5cf6' : '#F43F5E'} strokeWidth={3} fillOpacity={1} fill="url(#colorExpense)" />
                        </AreaChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="flex h-full items-center justify-center text-[#9691A3] dark:text-fintech-muted">No data available</div>
                    )}
                  </div>
                </div>
              )}

              {/* 6. Yearly Financial Report Table */}
              {showBlock('yearly') && (
                <div className="glass-card p-5 rounded-2xl lg:col-span-2">
                  <h3 className="text-sm font-bold text-[#6B667A] dark:text-fintech-muted uppercase tracking-wider mb-4">
                    Yearly Financial Report
                  </h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="border-b border-[#E8E5F0] dark:border-white/10 text-xs uppercase text-[#6B667A] dark:text-fintech-muted">
                          <th className="py-2.5">Year</th>
                          <th className="py-2.5 text-right">Income</th>
                          <th className="py-2.5 text-right">Expenses</th>
                          <th className="py-2.5 text-right">Net Savings</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E8E5F0] dark:divide-white/5">
                        {(data.yearlyData || []).map((row) => (
                          <tr key={row.year}>
                            <td className="py-3 font-bold text-[#171326] dark:text-white">{row.year}</td>
                            <td className="py-3 text-right font-semibold text-[#16A34A] dark:text-fintech-accent">{formatCurrency(row.income, currency)}</td>
                            <td className="py-3 text-right font-semibold text-[#171326] dark:text-white">{formatCurrency(row.expense, currency)}</td>
                            <td className="py-3 text-right font-bold text-[#6D4AFF] dark:text-fintech-accent">{formatCurrency(row.netSavings, currency)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* 7. Income Breakdown Report */}
              {showBlock('income') && (data.incomeCategoryData || []).length > 0 && (
                <div className="glass-card p-5 rounded-2xl lg:col-span-2">
                  <h3 className="text-sm font-bold text-[#6B667A] dark:text-fintech-muted uppercase tracking-wider mb-4">
                    Income Sources Report
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                    {data.incomeCategoryData.map((inc) => (
                      <div key={inc.name} className="p-3.5 rounded-xl bg-[#F8F7FF] dark:bg-white/[0.03] border border-[#E8E5F0] dark:border-white/5 flex justify-between items-center">
                        <div>
                          <p className="text-xs font-bold text-[#171326] dark:text-white">{inc.name}</p>
                          <p className="text-[11px] text-[#6B667A] dark:text-fintech-muted">{inc.count} records</p>
                        </div>
                        <p className="text-sm font-black text-[#16A34A] dark:text-fintech-accent">{formatCurrency(inc.amount, currency)}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 8. Budget Performance Report */}
              {showBlock('budget') && (
                <div className="glass-card p-5 rounded-2xl lg:col-span-2">
                  <h3 className="text-sm font-bold text-[#6B667A] dark:text-fintech-muted uppercase tracking-wider mb-4">
                    Budget Performance Report
                  </h3>
                  {(data.budgetPerformance || []).length === 0 ? (
                    <p className="text-sm text-[#6B667A] dark:text-fintech-muted">No budgets configured.</p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead>
                          <tr className="border-b border-[#E8E5F0] dark:border-white/10 text-xs uppercase text-[#6B667A] dark:text-fintech-muted">
                            <th className="py-2.5">Budget</th>
                            <th className="py-2.5">Category</th>
                            <th className="py-2.5 text-right">Limit</th>
                            <th className="py-2.5 text-right">Spent</th>
                            <th className="py-2.5 text-right">Usage</th>
                            <th className="py-2.5 text-right">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E8E5F0] dark:divide-white/5">
                          {data.budgetPerformance.map((b) => (
                            <tr key={b._id}>
                              <td className="py-3 font-bold text-[#171326] dark:text-white">{b.name}</td>
                              <td className="py-3 text-[#6B667A] dark:text-slate-300">{b.categoryName}</td>
                              <td className="py-3 text-right text-[#171326] dark:text-white">{formatCurrency(b.limitAmount, currency)}</td>
                              <td className="py-3 text-right font-semibold text-[#171326] dark:text-white">{formatCurrency(b.spent, currency)}</td>
                              <td className="py-3 text-right font-bold text-[#6D4AFF] dark:text-fintech-accent">{b.percentageUsed}%</td>
                              <td className="py-3 text-right">
                                <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                                  b.status === 'Exceeded'
                                    ? 'bg-red-100 text-[#DC2626] dark:bg-red-500/20 dark:text-red-400'
                                    : b.status === 'Warning' || b.status === 'Limit Reached'
                                      ? 'bg-amber-100 text-[#D97706] dark:bg-yellow-500/20 dark:text-yellow-400'
                                      : 'bg-[#ECFCCB] text-[#16A34A] dark:bg-fintech-accent/20 dark:text-fintech-accent'
                                }`}>
                                  {b.status}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
