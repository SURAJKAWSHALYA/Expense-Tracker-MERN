import React, { useState, useEffect } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import { getAnalytics } from '../services/analyticsService';
import { 
    LineChart, Line, BarChart, Bar, AreaChart, Area, PieChart, Pie, Cell,
    XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Legend
} from 'recharts';
import { TrendingUp, TrendingDown, ArrowDownUp, DollarSign, Calendar, Lightbulb, PieChart as PieChartIcon } from 'lucide-react';

export default function Analytics() {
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

    return (
        <DashboardLayout>
            <div className="flex flex-col gap-6 pb-12">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
                    <div>
                        <h1 className="text-3xl font-black tracking-tight text-white">Analytics</h1>
                        <p className="text-fintech-muted mt-1">Deep dive into your financial data.</p>
                    </div>
                    <div className="flex bg-white/5 rounded-xl p-1 overflow-x-auto w-full md:w-auto">
                        {ranges.map(range => (
                            <button
                                key={range.value}
                                onClick={() => setTimeRange(range.value)}
                                className={`px-4 py-2 text-sm font-bold rounded-lg transition-colors whitespace-nowrap ${timeRange === range.value ? 'bg-fintech-primary text-white shadow' : 'text-fintech-muted hover:text-white'}`}
                            >
                                {range.label}
                            </button>
                        ))}
                    </div>
                </div>

                {loading || !data ? (
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        {[1,2,3,4].map(i => <div key={i} className="h-32 bg-white/5 rounded-2xl animate-pulse"></div>)}
                        <div className="col-span-full h-80 bg-white/5 rounded-2xl animate-pulse"></div>
                    </div>
                ) : (
                    <>
                        {/* Summary Cards */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                            <div className="glass-card p-5 rounded-2xl">
                                <div className="flex justify-between items-start mb-2">
                                    <p className="text-xs text-fintech-muted font-bold uppercase tracking-wider">Total Income</p>
                                    <TrendingUp size={16} className="text-fintech-accent" />
                                </div>
                                <p className="text-2xl font-black text-white">${data.summary.totalIncome.toLocaleString()}</p>
                            </div>
                            <div className="glass-card p-5 rounded-2xl">
                                <div className="flex justify-between items-start mb-2">
                                    <p className="text-xs text-fintech-muted font-bold uppercase tracking-wider">Total Expenses</p>
                                    <TrendingDown size={16} className="text-red-400" />
                                </div>
                                <p className="text-2xl font-black text-white">${data.summary.totalExpense.toLocaleString()}</p>
                            </div>
                            <div className="glass-card p-5 rounded-2xl">
                                <div className="flex justify-between items-start mb-2">
                                    <p className="text-xs text-fintech-muted font-bold uppercase tracking-wider">Net Savings</p>
                                    <DollarSign size={16} className="text-fintech-primary" />
                                </div>
                                <p className="text-2xl font-black text-white">${data.summary.netSavings.toLocaleString()}</p>
                                <p className="text-xs font-bold mt-1 text-slate-300">Rate: <span className="text-fintech-accent">{data.summary.savingsRate}%</span></p>
                            </div>
                            <div className="glass-card p-5 rounded-2xl">
                                <div className="flex justify-between items-start mb-2">
                                    <p className="text-xs text-fintech-muted font-bold uppercase tracking-wider">Avg Daily Spend</p>
                                    <Calendar size={16} className="text-fintech-muted" />
                                </div>
                                <p className="text-2xl font-black text-white">${data.summary.avgDailySpending.toLocaleString(undefined, {maximumFractionDigits:2})}</p>
                            </div>
                        </div>

                        {/* Insights */}
                        {data.insights.length > 0 && (
                            <div className="glass-card p-5 rounded-2xl bg-fintech-primary/5 border border-fintech-primary/20">
                                <div className="flex items-center gap-2 mb-3">
                                    <Lightbulb size={20} className="text-fintech-accent" />
                                    <h3 className="font-bold text-white">Smart Insights</h3>
                                </div>
                                <ul className="space-y-2">
                                    {data.insights.map((insight, idx) => (
                                        <li key={idx} className="text-sm text-slate-300 flex items-start gap-2">
                                            <span className="text-fintech-primary mt-1">•</span> {insight}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {/* Charts */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                            
                            {/* Income vs Expense (Monthly) */}
                            <div className="glass-card p-5 rounded-2xl min-h-[350px] flex flex-col">
                                <h3 className="text-sm font-bold text-fintech-muted uppercase tracking-wider mb-6">Income vs Expense</h3>
                                <div className="flex-1 w-full h-full min-h-[250px]">
                                    {data.monthlyData.length > 0 ? (
                                        <ResponsiveContainer width="100%" height="100%">
                                            <BarChart data={data.monthlyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                                                <XAxis dataKey="month" stroke="#ffffff50" fontSize={12} tickLine={false} axisLine={false} />
                                                <YAxis stroke="#ffffff50" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `$${v/1000}k`} />
                                                <RechartsTooltip 
                                                    contentStyle={{ backgroundColor: '#160d24', border: '1px solid #ffffff10', borderRadius: '12px', color: '#fff' }} 
                                                    itemStyle={{ fontWeight: 'bold' }}
                                                />
                                                <Legend iconType="circle" />
                                                <Bar dataKey="income" name="Income" fill="#b2ff05" radius={[4, 4, 0, 0]} maxBarSize={40} />
                                                <Bar dataKey="expense" name="Expense" fill="#f43f5e" radius={[4, 4, 0, 0]} maxBarSize={40} />
                                            </BarChart>
                                        </ResponsiveContainer>
                                    ) : (
                                        <div className="flex h-full items-center justify-center text-fintech-muted">No data available</div>
                                    )}
                                </div>
                            </div>

                            {/* Category Distribution */}
                            <div className="glass-card p-5 rounded-2xl min-h-[350px] flex flex-col">
                                <h3 className="text-sm font-bold text-fintech-muted uppercase tracking-wider mb-6">Category Distribution</h3>
                                <div className="flex-1 w-full h-full min-h-[250px]">
                                    {data.categoryData.length > 0 ? (
                                        <ResponsiveContainer width="100%" height="100%">
                                            <PieChart>
                                                <Pie 
                                                    data={data.categoryData} 
                                                    innerRadius={60} 
                                                    outerRadius={90} 
                                                    paddingAngle={5} 
                                                    dataKey="amount" 
                                                    stroke="none"
                                                >
                                                    {data.categoryData.map((entry, index) => (
                                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                                    ))}
                                                </Pie>
                                                <RechartsTooltip 
                                                    contentStyle={{ backgroundColor: '#160d24', border: '1px solid #ffffff10', borderRadius: '12px', color: '#fff' }} 
                                                    formatter={(value) => `$${value.toLocaleString()}`}
                                                />
                                                <Legend 
                                                    layout="vertical" 
                                                    verticalAlign="middle" 
                                                    align="right"
                                                    formatter={(value, entry) => <span className="text-white text-sm font-medium">{value}</span>}
                                                />
                                            </PieChart>
                                        </ResponsiveContainer>
                                    ) : (
                                        <div className="flex h-full items-center justify-center text-fintech-muted">No data available</div>
                                    )}
                                </div>
                            </div>

                            {/* Daily Spending Trend */}
                            <div className="glass-card p-5 rounded-2xl min-h-[350px] flex flex-col lg:col-span-2">
                                <h3 className="text-sm font-bold text-fintech-muted uppercase tracking-wider mb-6">Daily Spending Trend</h3>
                                <div className="flex-1 w-full h-full min-h-[250px]">
                                    {data.dailyData.length > 0 ? (
                                        <ResponsiveContainer width="100%" height="100%">
                                            <AreaChart data={data.dailyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                                <defs>
                                                    <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                                                        <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8}/>
                                                        <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                                                    </linearGradient>
                                                </defs>
                                                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                                                <XAxis 
                                                    dataKey="date" 
                                                    stroke="#ffffff50" 
                                                    fontSize={12} 
                                                    tickLine={false} 
                                                    axisLine={false} 
                                                    tickFormatter={(v) => new Date(v).toLocaleDateString(undefined, {month:'short', day:'numeric'})}
                                                    minTickGap={30}
                                                />
                                                <YAxis stroke="#ffffff50" fontSize={12} tickLine={false} axisLine={false} />
                                                <RechartsTooltip 
                                                    contentStyle={{ backgroundColor: '#160d24', border: '1px solid #ffffff10', borderRadius: '12px', color: '#fff' }} 
                                                    labelFormatter={(v) => new Date(v).toLocaleDateString()}
                                                />
                                                <Area type="monotone" dataKey="expense" name="Expense" stroke="#8b5cf6" strokeWidth={3} fillOpacity={1} fill="url(#colorExpense)" />
                                            </AreaChart>
                                        </ResponsiveContainer>
                                    ) : (
                                        <div className="flex h-full items-center justify-center text-fintech-muted">No data available</div>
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
