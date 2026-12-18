import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../layouts/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import { getAnalytics } from '../services/analyticsService';
import { getBudgets } from '../services/budgetService';
import API from '../services/api';
import { CreditCard, ArrowDown, ArrowUp, Target, Plus, Receipt, Search, Wallet, TrendingUp } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

export default function Dashboard() {
  const { user } = useAuth();
  const [summary, setSummary] = useState({
    totalIncome: 0,
    totalExpense: 0,
    totalBalance: 0,
    netSavings: 0
  });
  const [monthlyData, setMonthlyData] = useState([]);
  const [categories, setCategories] = useState([]);
  const [recentTx, setRecentTx] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [analytics, txRes, budgetRes] = await Promise.all([
          getAnalytics('30d').catch(() => null),
          API.get('/transactions?limit=5').catch(() => ({ data: [] })),
          getBudgets().catch(() => [])
        ]);
        
        if (analytics) {
            setSummary({
                totalIncome: analytics.summary.totalIncome,
                totalExpense: analytics.summary.totalExpense,
                totalBalance: analytics.summary.totalIncome - analytics.summary.totalExpense,
                netSavings: analytics.summary.netSavings,
            });
            setCategories(analytics.categoryData || []);
            setMonthlyData(analytics.monthlyData || []);
        }
        if (txRes?.data) setRecentTx(txRes.data);
        if (budgetRes) setBudgets(budgetRes);

      } catch (err) {
        console.error("Dashboard data fetch error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const COLORS = ['#b2ff05', '#8b5cf6', '#06b6d4', '#f43f5e', '#f59e0b', '#10b981'];

  return (
    <DashboardLayout>
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-fintech-accent"></div>
        </div>
      ) : (
        <div className="flex flex-col gap-8 pb-12">
          
          <div className="flex justify-between items-end">
            <div>
              <p className="text-fintech-muted font-medium mb-1">
                Good morning{user?.fullName ? `, ${user.fullName.split(' ')[0]}` : ''}
              </p>
              <h1 className="text-3xl lg:text-4xl font-black tracking-tight text-slate-800 dark:text-white uppercase leading-none">
                Your Total<br/><span className="text-fintech-primary dark:text-fintech-accent">Balance</span>
              </h1>
            </div>
          </div>

          {/* Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            
            {/* Balance Card */}
            <div className="col-span-1 md:col-span-2 glass-card p-6 relative overflow-hidden bg-gradient-to-br from-fintech-card to-[#23123b] shadow-2xl shadow-fintech-primary/10">
              <div className="absolute top-0 right-0 w-32 h-32 bg-fintech-primary/20 rounded-full blur-3xl -mr-10 -mt-10 pointer-events-none"></div>
              <div className="flex justify-between items-start mb-6">
                <div>
                  <p className="text-xs font-semibold tracking-wider text-fintech-muted uppercase">Available Funds</p>
                  <p className="text-4xl font-black mt-2 text-white">${summary.totalBalance.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
                </div>
                <div className="bg-white/10 px-3 py-1 rounded-full border border-white/10 text-xs font-medium text-white backdrop-blur-md">
                  {new Date().toLocaleString('default', { month: 'long', year: 'numeric' })}
                </div>
              </div>
              
              <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-white/10">
                <div>
                  <p className="text-[10px] text-fintech-muted uppercase font-bold tracking-wider mb-1">Income</p>
                  <p className="text-sm font-bold text-fintech-accent flex items-center gap-1">
                    <ArrowUp size={12} /> ${summary.totalIncome.toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] text-fintech-muted uppercase font-bold tracking-wider mb-1">Expenses</p>
                  <p className="text-sm font-bold text-red-400 flex items-center gap-1">
                    <ArrowDown size={12} /> ${summary.totalExpense.toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] text-fintech-muted uppercase font-bold tracking-wider mb-1">Saved</p>
                  <p className="text-sm font-bold text-white flex items-center gap-1">
                    <Wallet size={12} /> ${summary.netSavings.toLocaleString()}
                  </p>
                </div>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="glass-card p-5 flex flex-col justify-between">
              <div className="flex justify-between items-start">
                <div className="p-2 bg-fintech-accent/20 text-fintech-accent rounded-xl">
                  <ArrowUp size={20} />
                </div>
                <span className="text-xs font-bold text-fintech-accent bg-fintech-accent/10 px-2 py-1 rounded-lg">+12%</span>
              </div>
              <div>
                <p className="text-xs text-fintech-muted font-bold tracking-wider uppercase mb-1">Total Income</p>
                <p className="text-2xl font-bold text-white">${summary.totalIncome.toLocaleString()}</p>
              </div>
            </div>

            <div className="glass-card p-5 flex flex-col justify-between">
              <div className="flex justify-between items-start">
                <div className="p-2 bg-red-500/20 text-red-400 rounded-xl">
                  <ArrowDown size={20} />
                </div>
                <span className="text-xs font-bold text-red-400 bg-red-400/10 px-2 py-1 rounded-lg">+5%</span>
              </div>
              <div>
                <p className="text-xs text-fintech-muted font-bold tracking-wider uppercase mb-1">Total Expense</p>
                <p className="text-2xl font-bold text-white">${summary.totalExpense.toLocaleString()}</p>
              </div>
            </div>
            
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Spending Chart */}
            <div className="lg:col-span-2 glass-card p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="font-bold tracking-widest text-sm uppercase text-slate-400">Spending Overview</h3>
                <div className="flex gap-2">
                  <button className="px-3 py-1 rounded-md text-xs font-bold bg-fintech-accent text-fintech-dark">M</button>
                  <button className="px-3 py-1 rounded-md text-xs font-bold text-fintech-muted hover:bg-white/5">Y</button>
                </div>
              </div>
              <div className="h-64 w-full">
                {monthlyData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={monthlyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8}/>
                          <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#8b8599' }} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#8b8599' }} tickFormatter={(val) => `$${val}`} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#160d24', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: '#fff' }}
                        itemStyle={{ color: '#fff' }}
                      />
                      <Area type="monotone" dataKey="expense" stroke="#8b5cf6" strokeWidth={3} fillOpacity={1} fill="url(#colorExpense)" />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-sm text-fintech-muted">No data available</div>
                )}
              </div>
            </div>

            {/* Expense Categories */}
            <div className="glass-card p-6 flex flex-col">
              <h3 className="font-bold tracking-widest text-sm uppercase text-slate-400 mb-6">Categories</h3>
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
                            dataKey="totalAmount"
                            stroke="none"
                          >
                            {categories.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip contentStyle={{ backgroundColor: '#160d24', border: 'none', borderRadius: '8px', color: '#fff' }} />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="space-y-3">
                      {categories.slice(0, 3).map((cat, i) => (
                        <div key={cat._id} className="flex justify-between items-center text-sm">
                          <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }}></div>
                            <span className="text-slate-300 capitalize">{cat.name}</span>
                          </div>
                          <span className="font-bold text-white">${cat.totalAmount}</span>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="flex-1 flex items-center justify-center text-sm text-fintech-muted">No expenses yet</div>
                )}
              </div>
            </div>

          </div>

          {/* Bottom Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Recent Transactions */}
            <div className="glass-card p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="font-bold tracking-widest text-sm uppercase text-slate-400">Recent Activity</h3>
                <Link to="/transactions" className="text-xs font-bold text-fintech-primary hover:text-fintech-accent transition-colors">View All</Link>
              </div>
              <div className="space-y-4">
                {recentTx.length > 0 ? recentTx.map(tx => (
                  <div key={tx._id} className="flex items-center justify-between p-3 bg-white/5 rounded-2xl hover:bg-white/10 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className={`p-3 rounded-xl ${tx.type === 'income' ? 'bg-fintech-accent/20 text-fintech-accent' : 'bg-fintech-primary/20 text-fintech-primary'}`}>
                        {tx.type === 'income' ? <ArrowUp size={20} /> : <Receipt size={20} />}
                      </div>
                      <div>
                        <p className="font-bold text-white">{tx.title}</p>
                        <p className="text-xs text-fintech-muted mt-0.5">{tx.category?.name || 'General'} • {new Date(tx.date).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <span className={`font-bold ${tx.type === 'income' ? 'text-fintech-accent' : 'text-white'}`}>
                      {tx.type === 'income' ? '+' : '-'}${tx.amount.toLocaleString()}
                    </span>
                  </div>
                )) : (
                  <p className="text-center text-fintech-muted py-4 text-sm">No recent activity.</p>
                )}
              </div>
            </div>

            <div className="glass-card p-6">
              <h3 className="font-bold tracking-widest text-sm uppercase text-slate-400 mb-6">Your Budgets</h3>
              <div className="space-y-6">
                {budgets.length > 0 ? budgets.slice(0,3).map(b => (
                  <div key={b._id}>
                    <div className="flex justify-between items-center mb-2">
                      <div className="flex items-center gap-2">
                        <div className="p-1.5 bg-white/10 rounded-lg"><Target size={14} className="text-fintech-accent" /></div>
                        <span className="font-bold text-white text-sm capitalize">{b.name}</span>
                      </div>
                      <span className="text-xs font-bold text-fintech-muted">${b.spent} / ${b.limitAmount}</span>
                    </div>
                    <div className="w-full bg-white/5 rounded-full h-2">
                      <div 
                        className="bg-fintech-primary h-2 rounded-full" 
                        style={{ width: `${Math.min((b.spent / b.limitAmount) * 100, 100)}%` }}
                      ></div>
                    </div>
                  </div>
                )) : (
                  <div className="flex flex-col items-center justify-center py-6 text-center">
                    <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center mb-3 text-fintech-muted">
                      <Target size={24} />
                    </div>
                    <p className="text-sm font-medium text-white mb-1">No Budgets Set</p>
                    <p className="text-xs text-fintech-muted">Create a budget to track spending.</p>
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