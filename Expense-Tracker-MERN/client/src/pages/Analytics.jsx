import React, { useState, useEffect } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { getAnalytics } from '../services/analyticsService';
import { formatCurrency, formatCompactCurrency } from '../utils/currency';
import { 
    BarChart, Bar, AreaChart, Area, PieChart, Pie, Cell,
    XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Legend
} from 'recharts';
import { TrendingUp, TrendingDown, DollarSign, Calendar, Lightbulb } from 'lucide-react';

export default function Analytics() {
    const { user } = useAuth();
    const { theme } = useTheme();
    const isDark = theme === 'dark';
    const currency = user?.currency || 'LKR';
    const isDemo = Boolean(user?.isDemo || user?.accountType === 'demo');

    const [timeRange, setTimeRange] = useState('30d');
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const result = await getAnalytics(timeRange);
                setData(result);
            } catch (err) {
                console.error("Failed to load analytics:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [timeRange]);

    const ranges = [
        { value: '7d', label: '7 Days' },
        { value: '30d', label: '30 Days' },
        { value: '3m', label: '3 Months' },
        { value: '6m', label: '6 Months' },
        { value: '1y', label: '1 Year' },
        { value: 'all', label: 'All Time' }
    ];

    const axisStroke = isDark ? '#ffffff50' : '#6B667A';
    const gridStroke = isDark ? '#ffffff10' : '#E8E5F0';
    const tooltipStyle = isDark
        ? { backgroundColor: '#160d24', border: '1px solid #ffffff10', borderRadius: '12px', color: '#fff' }
        : { backgroundColor: '#FFFFFF', border: '1px solid #E8E5F0', borderRadius: '12px', color: '#171326', boxShadow: '0 8px 24px rgba(23,19,38,0.08)' };

    return (
        <DashboardLayout>
            <div className="flex flex-col gap-6 pb-12">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
                    <div>
                        <h1 className="text-3xl font-black tracking-tight text-[#171326] dark:text-white">Analytics</h1>
                        <p className="text-[#6B667A] dark:text-fintech-muted mt-1">Deep dive into your financial data.</p>
                    </div>
                    <div className="flex bg-white border border-[#E8E5F0] dark:border-transparent dark:bg-white/5 rounded-xl p-1 overflow-x-auto w-full md:w-auto shadow-sm dark:shadow-none">
                        {ranges.map(range => (
                            <button
                                key={range.value}
                                onClick={() => setTimeRange(range.value)}
                                className={`px-4 py-2 text-sm font-bold rounded-lg transition-colors whitespace-nowrap ${timeRange === range.value ? 'bg-[#6D4AFF] dark:bg-fintech-primary text-white shadow' : 'text-[#6B667A] hover:text-[#6D4AFF] hover:bg-[#F8F7FF] dark:text-fintech-muted dark:hover:text-white dark:hover:bg-white/5'}`}
                            >
                                {range.label}
                            </button>
                        ))}
                    </div>
                </div>

                {loading || !data ? (
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        {[1,2,3,4].map(i => <div key={i} className="h-32 bg-[#E8E5F0]/70 dark:bg-white/5 rounded-2xl animate-pulse"></div>)}
                        <div className="col-span-full h-80 bg-[#E8E5F0]/70 dark:bg-white/5 rounded-2xl animate-pulse"></div>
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

                        {/* Insights */}
                        {data.insights.length > 0 && (
                            <div className="glass-card p-5 rounded-2xl bg-[#F8F7FF] dark:bg-fintech-primary/5 border border-[#E8E5F0] dark:border-fintech-primary/20">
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
                        )}

                        {/* Charts */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                            
                            {/* Income vs Expense (Monthly) */}
                            <div className="glass-card p-5 rounded-2xl min-h-[350px] flex flex-col">
                                <h3 className="text-sm font-bold text-[#6B667A] dark:text-fintech-muted uppercase tracking-wider mb-6">Income vs Expense</h3>
                                <div className="flex-1 w-full h-full min-h-[250px]">
                                    {data.monthlyData.length > 0 ? (
                                        <ResponsiveContainer width="100%" height="100%">
                                            <BarChart data={data.monthlyData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                                                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                                                <XAxis dataKey="month" stroke={axisStroke} fontSize={12} tickLine={false} axisLine={false} />
                                                <YAxis stroke={axisStroke} fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => formatCompactCurrency(v, currency)} />
                                                <RechartsTooltip 
                                                    contentStyle={tooltipStyle} 
                                                    itemStyle={{ fontWeight: 'bold' }}
                                                    formatter={(value) => formatCurrency(value, currency)}
                                                />
                                                <Legend iconType="circle" />
                                                <Bar dataKey="income" name="Income" fill={isDark ? '#b2ff05' : '#6D4AFF'} radius={[4, 4, 0, 0]} maxBarSize={40} />
                                                <Bar dataKey="expense" name="Expense" fill={isDark ? '#f43f5e' : '#F43F5E'} radius={[4, 4, 0, 0]} maxBarSize={40} />
                                            </BarChart>
                                        </ResponsiveContainer>
                                    ) : (
                                        <div className="flex h-full items-center justify-center text-[#9691A3] dark:text-fintech-muted">No data available</div>
                                    )}
                                </div>
                            </div>

                            {/* Category Distribution */}
                            <div className="glass-card p-5 rounded-2xl min-h-[350px] flex flex-col overflow-hidden">
                                {(() => {
                                    const sortedCategories = [...(data.categoryData || [])].sort((a, b) => (b.amount || 0) - (a.amount || 0));
                                    const totalCatAmount = sortedCategories.reduce((sum, item) => sum + (item.amount || 0), 0);

                                    return (
                                        <>
                                            <div className="flex items-center justify-between gap-2 mb-4">
                                                <h3 className="text-sm font-bold text-[#6B667A] dark:text-fintech-muted uppercase tracking-wider">Category Distribution</h3>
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
                                                                <RechartsTooltip
                                                                    contentStyle={tooltipStyle}
                                                                    formatter={(value, name) => [formatCurrency(value, currency), name]}
                                                                />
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
                                                                        <span
                                                                            className="w-2.5 h-2.5 rounded-full shrink-0"
                                                                            style={{ backgroundColor: entry.color || '#6D4AFF' }}
                                                                        />
                                                                        <span className="text-xs font-medium text-[#171326] dark:text-white truncate">
                                                                            {entry.name}
                                                                        </span>
                                                                    </div>
                                                                    <div className="flex items-center gap-2 shrink-0 text-[11px] tabular-nums">
                                                                        <span className="font-semibold text-[#6B667A] dark:text-slate-300">
                                                                            {formatCurrency(entry.amount, currency)}
                                                                        </span>
                                                                        <span className="font-bold text-[#6D4AFF] dark:text-fintech-accent w-8 text-right">
                                                                            {pct}%
                                                                        </span>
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

                            {/* Daily Spending Trend */}
                            <div className="glass-card p-5 rounded-2xl min-h-[350px] flex flex-col lg:col-span-2">
                                <h3 className="text-sm font-bold text-[#6B667A] dark:text-fintech-muted uppercase tracking-wider mb-6">Daily Spending Trend</h3>
                                <div className="flex-1 w-full h-full min-h-[250px]">
                                    {data.dailyData.length > 0 ? (
                                        <ResponsiveContainer width="100%" height="100%">
                                            <AreaChart data={data.dailyData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                                                <defs>
                                                    <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                                                        <stop offset="5%" stopColor={isDark ? '#8b5cf6' : '#F43F5E'} stopOpacity={isDark ? 0.55 : 0.25}/>
                                                        <stop offset="95%" stopColor={isDark ? '#8b5cf6' : '#F43F5E'} stopOpacity={0}/>
                                                    </linearGradient>
                                                </defs>
                                                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                                                <XAxis 
                                                    dataKey="date" 
                                                    stroke={axisStroke} 
                                                    fontSize={12} 
                                                    tickLine={false} 
                                                    axisLine={false} 
                                                    tickFormatter={(v) => new Date(v).toLocaleDateString(undefined, {month:'short', day:'numeric'})}
                                                    minTickGap={30}
                                                />
                                                <YAxis stroke={axisStroke} fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => formatCompactCurrency(v, currency)} />
                                                <RechartsTooltip 
                                                    contentStyle={tooltipStyle} 
                                                    labelFormatter={(v) => new Date(v).toLocaleDateString()}
                                                    formatter={(value) => formatCurrency(value, currency)}
                                                />
                                                <Area type="monotone" dataKey="expense" name="Expense" stroke={isDark ? '#8b5cf6' : '#F43F5E'} strokeWidth={3} fillOpacity={1} fill="url(#colorExpense)" />
                                            </AreaChart>
                                        </ResponsiveContainer>
                                    ) : (
                                        <div className="flex h-full items-center justify-center text-[#9691A3] dark:text-fintech-muted">No data available</div>
                                    )}
                                </div>
                            </div>

                        </div>
                    </>
                )}
            </div>
        </DashboardLayout>
    );
}
