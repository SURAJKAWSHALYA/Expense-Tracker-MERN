import React, { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import SummaryCard from '../components/SummaryCard';
import MonthlyBarChart from '../components/charts/MonthlyBarChart';
import SavingsGauge from '../components/charts/SavingsGauge';
import CategoryListWidget from '../components/charts/CategoryListWidget';
import { getAnalyticsSummary, getCategoryBreakdown, getMonthlyData } from '../services/analyticsService';

// Using some simple SVG icons (you can replace these with heroicons or react-icons later)
const WalletIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
  </svg>
);
const TrendingUpIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
  </svg>
);
const TrendingDownIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-rose-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6" />
  </svg>
);
const PiggyBankIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

function Dashboard() {
  const [summary, setSummary] = useState({
    totalIncome: 0,
    totalExpense: 0,
    totalBalance: 0,
    totalSavings: 0
  });
  const [categoryData, setCategoryData] = useState([]);
  const [monthlyData, setMonthlyData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        // Execute all 3 API calls at the same time for better performance
        const [summaryRes, categoryRes, monthlyRes] = await Promise.all([
          getAnalyticsSummary(),
          getCategoryBreakdown(),
          getMonthlyData()
        ]);

        if (summaryRes.success) setSummary(summaryRes.data);
        if (categoryRes.success) setCategoryData(categoryRes.data);
        if (monthlyRes.success) setMonthlyData(monthlyRes.data);

      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-indigo-950 dark:bg-[#020617] flex">
        <Sidebar />
        <div className="flex-1 ml-64 p-4 md:p-6 transition-all duration-300 h-screen overflow-hidden">
          <div className="bg-slate-50 dark:bg-slate-900/50 backdrop-blur-xl border border-indigo-100 dark:border-white/10 rounded-[32px] w-full h-full p-6 md:p-8 shadow-2xl relative animate-pulse">
            <div className="h-8 bg-slate-200 dark:bg-slate-700 rounded w-48 mb-2"></div>
            <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-64 mb-10"></div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
              {[1,2,3,4].map(i => (
                <div key={i} className="h-32 bg-slate-200 dark:bg-slate-700 rounded-3xl"></div>
              ))}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              <div className="h-80 bg-slate-200 dark:bg-slate-700 rounded-3xl xl:col-span-1"></div>
              <div className="h-80 bg-slate-200 dark:bg-slate-700 rounded-3xl xl:col-span-1"></div>
              <div className="h-80 bg-slate-200 dark:bg-slate-700 rounded-3xl md:col-span-2 xl:col-span-1"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-indigo-950 dark:bg-[#020617] flex">
        <Sidebar />
        <div className="flex-1 ml-64 p-4 md:p-6 transition-all duration-300 h-screen">
          <div className="p-6 bg-red-100/10 border border-red-500/20 text-red-500 rounded-2xl m-6 max-w-lg shadow-sm">
            <h3 className="font-bold text-lg mb-1">Unable to load dashboard data.</h3>
            <p className="text-red-400 text-sm">{error}. Please try again later.</p>
          </div>
        </div>
      </div>
    );
  }

  // Check if it's a new user with no transactions
  const hasTransactions = summary.totalIncome > 0 || summary.totalExpense > 0;

  return (
    <div className="min-h-screen bg-indigo-950 dark:bg-[#020617] flex">
      {/* Fixed Sidebar */}
      <Sidebar />
      
      {/* Main Content Area - Rounded container matching the UI image */}
      <div className="flex-1 ml-64 p-4 md:p-6 transition-all duration-300 h-screen overflow-hidden">
        <div className="bg-slate-50 dark:bg-slate-900/50 backdrop-blur-xl border border-indigo-100 dark:border-white/10 rounded-[32px] w-full h-full p-6 md:p-8 overflow-y-auto shadow-2xl relative custom-scrollbar">
          
          {/* Header Row */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4">
            <div>
              <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Dashboard</h1>
              <p className="text-slate-500 dark:text-slate-400 mt-1">Welcome back! Here's your financial overview.</p>
            </div>
            <button className="px-5 py-2.5 bg-indigo-950 dark:bg-yellow-400 text-white dark:text-slate-950 rounded-xl font-medium text-sm hover:opacity-90 transition-opacity shadow-lg shadow-indigo-950/20 dark:shadow-yellow-400/20">
              Add Custom Widget
            </button>
          </div>

          {!hasTransactions ? (
            <div className="bg-indigo-50 dark:bg-white/5 p-8 rounded-3xl border border-indigo-100 dark:border-white/10 text-center shadow-inner">
              <h2 className="text-2xl font-semibold text-indigo-900 dark:text-yellow-400 mb-2">No transactions yet.</h2>
              <p className="text-indigo-600 dark:text-slate-300 mb-6">Start adding your income and expenses to see your analytics come alive.</p>
              <button className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition">Add Transaction</button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-6">
              <SummaryCard 
                title="Total Balance" 
                amount={summary.totalBalance} 
                icon={<WalletIcon />} 
                bgColor="bg-white dark:bg-white/5"
                textColor="text-slate-700 dark:text-white"
              />
              <SummaryCard 
                title="Total Income" 
                amount={summary.totalIncome} 
                icon={<TrendingUpIcon />} 
                bgColor="bg-white dark:bg-white/5"
                textColor="text-slate-700 dark:text-white"
              />
              <SummaryCard 
                title="Total Expense" 
                amount={summary.totalExpense} 
                icon={<TrendingDownIcon />} 
                bgColor="bg-white dark:bg-white/5"
                textColor="text-slate-700 dark:text-white"
              />
              <SummaryCard 
                title="Total Savings" 
                amount={summary.totalSavings} 
                icon={<PiggyBankIcon />} 
                bgColor="bg-white dark:bg-white/5"
                textColor="text-slate-700 dark:text-white"
              />
            </div>
          )}
          
          {hasTransactions && (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {/* Savings Gauge */}
              <div className="xl:col-span-1">
                <SavingsGauge summary={summary} />
              </div>
              
              {/* Category Breakdown */}
              <div className="xl:col-span-1">
                <CategoryListWidget data={categoryData} />
              </div>
              
              {/* Monthly Bar Chart */}
              <div className="md:col-span-2 xl:col-span-1">
                <MonthlyBarChart data={monthlyData} />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;