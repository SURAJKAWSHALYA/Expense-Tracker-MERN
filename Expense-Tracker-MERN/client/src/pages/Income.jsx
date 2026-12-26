import React, { useState, useEffect } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import MotionIllustration from '../components/ui/MotionIllustration';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { formatCurrency } from '../utils/currency';
import { getTransactions, deleteTransaction } from '../services/transactionService';
import { getCategories } from '../services/categoryService';
import TransactionList from '../components/TransactionList';
import AddTransactionModal from '../components/AddTransactionModal';
import { Download, Filter, Plus, ArrowUp, Calendar, Search, PieChart as PieChartIcon } from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';

export default function Income() {
  const { theme } = useTheme();
  const { user } = useAuth();
  const currency = user?.currency || 'LKR';
  const isDark = theme === 'dark';
  const [data, setData] = useState({ transactions: [], count: 0, page: 1, pages: 1 });
  const [monthlyTotal, setMonthlyTotal] = useState(0);
  const [totalIncome, setTotalIncome] = useState(0);
  const [sources, setSources] = useState([]);
  
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editTx, setEditTx] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const [filters, setFilters] = useState({
    page: 1,
    limit: 10,
    type: 'income',
    dateRange: 'All',
    category: 'All',
    search: '',
    sortBy: 'date',
    sortOrder: 'desc'
  });

  const [showFilters, setShowFilters] = useState(false);
  const [categoryList, setCategoryList] = useState([]);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    getCategories().then(setCategoryList).catch(() => {});
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      // 1. Fetch filtered transactions
      const res = await getTransactions(filters);
      setData({
        transactions: res.data,
        count: res.total,
        page: res.page,
        pages: res.pages
      });

      // 2. Fetch all-time income stats separately (without pagination/date filters to get true totals)
      const statsRes = await getTransactions({ type: 'income', limit: 1000 }); // grabbing max for chart agg
      
      const allTx = statsRes.data;
      setTotalIncome(allTx.reduce((sum, tx) => sum + tx.amount, 0));

      // Monthly
      const currentMonth = new Date().getMonth();
      const currentYear = new Date().getFullYear();
      const mTotal = allTx.reduce((sum, tx) => {
        const txDate = new Date(tx.date);
        if (txDate.getMonth() === currentMonth && txDate.getFullYear() === currentYear) {
          return sum + tx.amount;
        }
        return sum;
      }, 0);
      setMonthlyTotal(mTotal);

      // Sources (Categories)
      const sourceMap = {};
      allTx.forEach(tx => {
        const cat = tx.category?.name || 'Other';
        sourceMap[cat] = (sourceMap[cat] || 0) + tx.amount;
      });
      const sourceData = Object.keys(sourceMap).map(key => ({
        name: key,
        value: sourceMap[key]
      }));
      setSources(sourceData);

    } catch (err) {
      console.error("Failed to fetch income:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const onSynced = () => fetchData();
    window.addEventListener('coinkeeper:transactions-synced', onSynced);
    return () => window.removeEventListener('coinkeeper:transactions-synced', onSynced);
  }, [filters]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value, page: 1 }));
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= data.pages) {
      setFilters(prev => ({ ...prev, page: newPage }));
    }
  };

  const handleDelete = async () => {
    if (!deleteConfirm) return;
    try {
      await deleteTransaction(deleteConfirm);
      setDeleteConfirm(null);
      setFeedback({ type: 'success', text: 'Income record deleted successfully.' });
      fetchData();
    } catch (err) {
      console.error("Error deleting", err);
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Failed to delete income record.' });
    }
  };

  const COLORS = isDark
    ? ['#b2ff05', '#06b6d4', '#8b5cf6', '#f59e0b', '#10b981']
    : ['#6D4AFF', '#84CC16', '#8B5CF6', '#FACC15', '#16A34A'];

  const tooltipStyle = isDark
    ? { backgroundColor: '#160d24', border: 'none', borderRadius: '8px', color: '#fff' }
    : { backgroundColor: '#FFFFFF', border: '1px solid #E8E5F0', borderRadius: '8px', color: '#171326' };

  return (
    <DashboardLayout>
      <div className="flex flex-col gap-6 pb-12">
        
        {/* Header section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center gap-4">
            <MotionIllustration
              src="/assets/illustrations/income-wallet.png"
              alt="Income wallet illustration"
              preset="income"
              glow="emerald"
              lazy={false}
              className="hidden sm:inline-flex h-16 w-28 md:h-20 md:w-32 shrink-0"
            />
            <div>
              <h1 className="text-3xl font-black tracking-tight text-[#171326] dark:text-white">Income</h1>
              <p className="text-[#6B667A] dark:text-fintech-muted mt-1">Track and analyze your income sources.</p>
            </div>
          </div>
          <button 
            onClick={() => { setEditTx({ type: 'income' }); setIsModalOpen(true); }}
            className="w-full md:w-auto flex items-center justify-center gap-2 px-6 py-2.5 bg-[#6D4AFF] hover:bg-[#5B38EB] text-white dark:bg-fintech-accent dark:hover:bg-fintech-accent/90 dark:text-fintech-dark rounded-xl font-bold transition-all shadow-lg shadow-[#6D4AFF]/20 dark:shadow-fintech-accent/20"
          >
            <Plus size={18} /> Add Income
          </button>
        </div>

        {feedback && (
          <div className={`px-4 py-3 rounded-2xl text-sm font-semibold border ${feedback.type === 'success' ? 'bg-[#F0FDF4] text-[#16A34A] border-[#16A34A]/20 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/25' : 'bg-[#FEF2F2] text-[#DC2626] border-[#DC2626]/20 dark:bg-red-500/15 dark:text-red-300 dark:border-red-500/25'}`}>
            {feedback.text}
          </div>
        )}

        {/* Top Widgets */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="glass-card p-6 rounded-2xl flex flex-col justify-between min-h-[140px]">
            <div className="flex justify-between items-start mb-2">
              <p className="text-xs text-[#6B667A] dark:text-fintech-muted font-bold uppercase tracking-wider">Total Income</p>
              <div className="p-2 bg-[#ECFCCB] text-[#16A34A] dark:bg-fintech-accent/20 dark:text-fintech-accent rounded-lg"><ArrowUp size={16} /></div>
            </div>
            <p className="text-3xl font-black text-[#171326] dark:text-white">{formatCurrency(totalIncome, currency)}</p>
          </div>
          <div className="glass-card p-6 rounded-2xl flex flex-col justify-between min-h-[140px]">
            <div className="flex justify-between items-start mb-2">
              <p className="text-xs text-[#6B667A] dark:text-fintech-muted font-bold uppercase tracking-wider">This Month</p>
              <div className="p-2 bg-[#F0EBFF] text-[#6D4AFF] dark:bg-white/5 dark:text-slate-300 rounded-lg"><Calendar size={16} /></div>
            </div>
            <p className="text-3xl font-black text-[#171326] dark:text-white">{formatCurrency(monthlyTotal, currency)}</p>
          </div>
          <div className="glass-card p-6 rounded-2xl flex items-center gap-4 min-h-[140px]">
            <div className="h-24 w-24">
              {sources.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={sources} innerRadius={25} outerRadius={40} paddingAngle={5} dataKey="value" stroke="none">
                      {sources.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                    </Pie>
                    <Tooltip contentStyle={tooltipStyle} formatter={(value) => formatCurrency(value, currency)} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-[#F8F7FF] dark:bg-white/5 rounded-full"><PieChartIcon size={24} className="text-[#6D4AFF] dark:text-fintech-muted" /></div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs text-[#6B667A] dark:text-fintech-muted font-bold uppercase tracking-wider mb-2">Top Source</p>
              <p className="text-lg font-bold text-[#171326] dark:text-white capitalize truncate">{sources.length > 0 ? sources.sort((a,b)=>b.value-a.value)[0].name : 'N/A'}</p>
            </div>
            <MotionIllustration
              src="/assets/illustrations/income-growth.png"
              alt="Income growth statistics"
              preset="income"
              glow="violet"
              className="hidden xl:inline-flex h-20 w-20 shrink-0"
            />
          </div>
        </div>

        {/* Transactions Section */}
        <div className="glass-card p-4 rounded-2xl">
          <div className="flex flex-col md:flex-row gap-4 justify-between items-center mb-6">
            <h3 className="text-lg font-bold text-[#171326] dark:text-white">Income History</h3>
            <div className="flex gap-2 w-full md:w-auto">
              <div className="relative w-full md:w-64">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#9691A3] dark:text-fintech-muted"><Search size={14} /></div>
                <input
                  type="text"
                  placeholder="Search..."
                  value={filters.search}
                  onChange={(e) => setFilters(p => ({...p, search: e.target.value, page: 1}))}
                  className="w-full bg-white border border-[#E8E5F0] text-[#171326] placeholder:text-[#9691A3] dark:bg-white/5 dark:border-white/10 rounded-lg py-1.5 pl-9 pr-3 text-sm dark:text-white focus:outline-none focus:border-[#6D4AFF] focus:ring-2 focus:ring-[#6D4AFF]/20 dark:focus:ring-fintech-accent"
                />
              </div>
              <button onClick={() => setShowFilters(!showFilters)} className="px-3 py-1.5 bg-white border border-[#E8E5F0] text-[#6B667A] hover:bg-[#F8F7FF] hover:text-[#6D4AFF] dark:bg-white/5 dark:border-white/10 rounded-lg dark:text-fintech-muted dark:hover:text-white transition-colors">
                <Filter size={16} />
              </button>
            </div>
          </div>

          {showFilters && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6 pt-4 border-t border-[#E8E5F0] dark:border-white/5">
              <div>
                <label className="block text-[10px] font-bold text-[#6B667A] dark:text-fintech-muted uppercase mb-1">Category</label>
                <select name="category" value={filters.category} onChange={handleFilterChange} className="w-full bg-white border border-[#E8E5F0] text-[#171326] focus:border-[#6D4AFF] dark:bg-white/5 dark:border-white/10 rounded-lg px-2 py-1.5 text-sm dark:text-white focus:outline-none appearance-none">
                  <option value="All" className="bg-white text-[#171326] dark:bg-[#160d24] dark:text-white">All Categories</option>
                  {categoryList.map((c) => (
                    <option key={c._id} value={c._id} className="bg-white text-[#171326] dark:bg-[#160d24] dark:text-white">{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-[#6B667A] dark:text-fintech-muted uppercase mb-1">Date Range</label>
                <select name="dateRange" value={filters.dateRange} onChange={handleFilterChange} className="w-full bg-white border border-[#E8E5F0] text-[#171326] focus:border-[#6D4AFF] dark:bg-white/5 dark:border-white/10 rounded-lg px-2 py-1.5 text-sm dark:text-white focus:outline-none appearance-none">
                  <option value="All" className="bg-white text-[#171326] dark:bg-[#160d24] dark:text-white">All Time</option>
                  <option value="Today" className="bg-white text-[#171326] dark:bg-[#160d24] dark:text-white">Today</option>
                  <option value="This Week" className="bg-white text-[#171326] dark:bg-[#160d24] dark:text-white">This Week</option>
                  <option value="This Month" className="bg-white text-[#171326] dark:bg-[#160d24] dark:text-white">This Month</option>
                  <option value="This Year" className="bg-white text-[#171326] dark:bg-[#160d24] dark:text-white">This Year</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-[#6B667A] dark:text-fintech-muted uppercase mb-1">Sort By</label>
                <select name="sortBy" value={filters.sortBy} onChange={handleFilterChange} className="w-full bg-white border border-[#E8E5F0] text-[#171326] focus:border-[#6D4AFF] dark:bg-white/5 dark:border-white/10 rounded-lg px-2 py-1.5 text-sm dark:text-white focus:outline-none appearance-none">
                  <option value="date" className="bg-white text-[#171326] dark:bg-[#160d24] dark:text-white">Date</option>
                  <option value="amount" className="bg-white text-[#171326] dark:bg-[#160d24] dark:text-white">Amount</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-[#6B667A] dark:text-fintech-muted uppercase mb-1">Order</label>
                <select name="sortOrder" value={filters.sortOrder} onChange={handleFilterChange} className="w-full bg-white border border-[#E8E5F0] text-[#171326] focus:border-[#6D4AFF] dark:bg-white/5 dark:border-white/10 rounded-lg px-2 py-1.5 text-sm dark:text-white focus:outline-none appearance-none">
                  <option value="desc" className="bg-white text-[#171326] dark:bg-[#160d24] dark:text-white">Descending</option>
                  <option value="asc" className="bg-white text-[#171326] dark:bg-[#160d24] dark:text-white">Ascending</option>
                </select>
              </div>
            </div>
          )}

          <TransactionList 
            transactions={data.transactions} 
            loading={loading}
            onEdit={(tx) => { setEditTx(tx); setIsModalOpen(true); }}
            onDelete={(id) => setDeleteConfirm(id)}
          />

          {!loading && data.pages > 1 && (
            <div className="flex justify-between items-center mt-6 pt-4 border-t border-[#E8E5F0] dark:border-white/5">
              <span className="text-sm text-[#6B667A] dark:text-fintech-muted">Page {data.page} of {data.pages}</span>
              <div className="flex gap-2">
                <button onClick={() => handlePageChange(data.page - 1)} disabled={data.page === 1} className="px-3 py-1 bg-[#F8F7FF] border border-[#E8E5F0] text-[#171326] dark:bg-white/5 dark:border-transparent rounded-lg text-sm font-bold dark:text-white disabled:opacity-30">Prev</button>
                <button onClick={() => handlePageChange(data.page + 1)} disabled={data.page === data.pages} className="px-3 py-1 bg-[#F8F7FF] border border-[#E8E5F0] text-[#171326] dark:bg-white/5 dark:border-transparent rounded-lg text-sm font-bold dark:text-white disabled:opacity-30">Next</button>
              </div>
            </div>
          )}
        </div>
      </div>

      <AddTransactionModal 
        isOpen={isModalOpen} 
        onClose={(refresh) => {
          setIsModalOpen(false);
          if (refresh) {
            setFeedback({ type: 'success', text: editTx?._id ? 'Income record updated successfully.' : 'Income record added successfully.' });
            fetchData();
          }
        }} 
        initialData={editTx}
      />

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-[#171326]/35 dark:bg-black/60 backdrop-blur-sm" onClick={() => setDeleteConfirm(null)}></div>
          <div className="relative bg-white dark:bg-fintech-card border border-[#E8E5F0] dark:border-white/10 rounded-2xl p-6 w-full max-w-sm shadow-2xl">
            <h3 className="text-xl font-bold text-[#171326] dark:text-white mb-2">Delete Income?</h3>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setDeleteConfirm(null)} className="flex-1 py-2 rounded-xl font-bold text-[#171326] bg-[#F5F6FA] hover:bg-[#F8F7FF] border border-[#E8E5F0] dark:border-transparent dark:text-white dark:bg-white/5 dark:hover:bg-white/10">Cancel</button>
              <button onClick={handleDelete} className="flex-1 py-2 rounded-xl font-bold text-white bg-[#DC2626] hover:bg-red-700">Delete</button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
