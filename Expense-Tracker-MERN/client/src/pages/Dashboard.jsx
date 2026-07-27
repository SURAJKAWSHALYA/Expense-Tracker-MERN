import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import SummaryCard from '../components/SummaryCard';
import MonthlyBarChart from '../components/charts/MonthlyBarChart';
import MonthlyLineChart from '../components/charts/MonthlyLineChart';
import CategoryPieChart from '../components/charts/CategoryPieChart';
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
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 bg-red-100 text-red-700 rounded-lg m-6">
        <h3 className="font-bold">Error</h3>
        <p>{error}</p>
      </div>
    );
  }

  // Check if it's a new user with no transactions
  const hasTransactions = summary.totalIncome > 0 || summary.totalExpense > 0;

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="p-6 md:p-8 max-w-7xl mx-auto w-full">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-800">Dashboard</h1>
          <p className="text-slate-500 mt-1">Welcome back! Here's your financial overview.</p>
        </div>

        {!hasTransactions ? (
          <div className="bg-blue-50 p-6 rounded-xl border border-blue-100 text-center">
            <h2 className="text-xl font-semibold text-blue-800 mb-2">Welcome to Expense Tracker!</h2>
            <p className="text-blue-600 mb-4">You don't have any transactions yet. Add some income or expenses to see your dashboard come alive.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <SummaryCard 
              title="Total Balance" 
              amount={summary.totalBalance} 
              icon={<WalletIcon />} 
              bgColor="bg-blue-50"
              textColor="text-blue-700"
            />
            <SummaryCard 
              title="Total Income" 
              amount={summary.totalIncome} 
              icon={<TrendingUpIcon />} 
              bgColor="bg-emerald-50"
              textColor="text-emerald-700"
            />
            <SummaryCard 
              title="Total Expense" 
              amount={summary.totalExpense} 
              icon={<TrendingDownIcon />} 
              bgColor="bg-rose-50"
              textColor="text-rose-700"
            />
            <SummaryCard 
              title="Total Savings" 
              amount={summary.totalSavings} 
              icon={<PiggyBankIcon />} 
              bgColor="bg-purple-50"
              textColor="text-purple-700"
            />
          </div>
        )}
        
        {hasTransactions && (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
              <MonthlyBarChart data={monthlyData} />
              <CategoryPieChart data={categoryData} />
            </div>
            <div className="mt-8">
              <MonthlyLineChart data={monthlyData} />
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default Dashboard;