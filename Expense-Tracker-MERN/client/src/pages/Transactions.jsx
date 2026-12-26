import React, { useState, useEffect } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import MotionIllustration from '../components/ui/MotionIllustration';
import { getTransactions, deleteTransaction } from '../services/transactionService';
import TransactionList from '../components/TransactionList';
import AddTransactionModal from '../components/AddTransactionModal';
import { Download, Filter, Plus, Search, ArrowUp, ArrowDown, Wallet, Hash } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { formatCurrency } from '../utils/currency';

export default function Transactions() {
  const { user } = useAuth();
  const currency = user?.currency || 'LKR';
  const [data, setData] = useState({
    transactions: [],
    totals: { income: 0, expense: 0, balance: 0 },
    count: 0,
    page: 1,
    pages: 1
  });
  
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editTx, setEditTx] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const [filters, setFilters] = useState({
    page: 1,
    limit: 20,
    type: 'All',
    dateRange: 'All',
    category: 'All',
    search: '',
    sortBy: 'date',
    sortOrder: 'desc'
  });

  const [showFilters, setShowFilters] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await getTransactions(filters);
      setData({
        transactions: res.data,
        totals: res.totals,
        count: res.total,
        page: res.page,
        pages: res.pages
      });
    } catch (err) {
      console.error("Failed to fetch transactions:", err);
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

  const handleSearchChange = (e) => {
    setFilters(prev => ({ ...prev, search: e.target.value, page: 1 }));
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= data.pages) {
      setFilters(prev => ({ ...prev, page: newPage }));
    }
  };

  const exportCSV = () => {
    if (!data.transactions || data.transactions.length === 0) return;
    
    const headers = ['Date', 'Title', 'Description', 'Category', 'Type', 'Payment Method', 'Amount', 'Status'];
    const rows = data.transactions.map(tx => [
      new Date(tx.date).toLocaleDateString(),
      `"${tx.title}"`,
      `"${tx.description || ''}"`,
      tx.category?.name || 'General',
      tx.type,
      tx.paymentMethod,
      tx.amount,
      tx.status || 'completed'
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(e => e.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `transactions_export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDelete = async () => {
    if (!deleteConfirm) return;
    try {
      await deleteTransaction(deleteConfirm);
      setDeleteConfirm(null);
      fetchData(); // Refresh list
    } catch (err) {
      console.error("Error deleting transaction", err);
    }
  };

  return (
    <DashboardLayout>
      <div className="flex flex-col gap-6 pb-12">
        
        {/* Header section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center gap-4">
            <MotionIllustration
              src="/assets/illustrations/transaction-cards.png"
              alt="Transactions and cards"
              preset="wallet"
              glow="violet"
              lazy={false}
              className="hidden sm:inline-flex h-16 w-16 md:h-20 md:w-20 shrink-0"
            />
            <div>
              <h1 className="text-3xl font-black tracking-tight text-[#171326] dark:text-white">Transactions</h1>
              <p className="text-[#6B667A] dark:text-fintech-muted mt-1">Manage and track all your financial activity.</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 w-full md:w-auto">
            <button 
              onClick={() => { setEditTx(null); setIsModalOpen(true); }}
              className="flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2 bg-[#6D4AFF] hover:bg-[#5B38EB] dark:bg-fintech-primary dark:hover:bg-fintech-primary/90 text-white rounded-xl font-bold transition-all shadow-sm shadow-[#6D4AFF]/20"
            >
              <Plus size={16} /> Add 
            </button>
            <button 
              onClick={exportCSV}
              className="flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2 bg-white border border-[#E8E5F0] hover:bg-[#F8F7FF] text-[#171326] dark:bg-white/5 dark:border-white/10 dark:hover:bg-white/10 dark:text-white rounded-xl font-bold transition-all"
            >
              <Download size={16} /> Export
            </button>
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="glass-card p-4 rounded-2xl flex items-center gap-4">
            <div className="p-3 bg-[#F8F7FF] text-[#6D4AFF] dark:bg-white/5 dark:text-slate-300 rounded-xl"><Hash size={20} /></div>
            <div>
              <p className="text-xs text-[#6B667A] dark:text-fintech-muted font-bold uppercase tracking-wider">Total</p>
              <p className="text-xl font-bold text-[#171326] dark:text-white">{data.total ?? data.count}</p>
            </div>
          </div>
          <div className="glass-card p-4 rounded-2xl flex items-center gap-4">
            <div className="p-3 bg-[#ECFCCB] text-[#16A34A] dark:bg-fintech-accent/10 dark:text-fintech-accent rounded-xl"><ArrowUp size={20} /></div>
            <div>
              <p className="text-xs text-[#6B667A] dark:text-fintech-muted font-bold uppercase tracking-wider">Income</p>
              <p className="text-xl font-bold text-[#16A34A] dark:text-fintech-accent">{formatCurrency(data.totals.income, currency)}</p>
            </div>
          </div>
          <div className="glass-card p-4 rounded-2xl flex items-center gap-4">
            <div className="p-3 bg-[#FEF2F2] text-[#DC2626] dark:bg-fintech-primary/10 dark:text-fintech-primary rounded-xl"><ArrowDown size={20} /></div>
            <div>
              <p className="text-xs text-[#6B667A] dark:text-fintech-muted font-bold uppercase tracking-wider">Expenses</p>
              <p className="text-xl font-bold text-[#171326] dark:text-white">{formatCurrency(data.totals.expense, currency)}</p>
            </div>
          </div>
          <div className="glass-card p-4 rounded-2xl flex items-center gap-4">
            <div className="p-3 bg-[#F0EBFF] text-[#6D4AFF] dark:bg-white/10 dark:text-white rounded-xl"><Wallet size={20} /></div>
            <div>
              <p className="text-xs text-[#6B667A] dark:text-fintech-muted font-bold uppercase tracking-wider">Net</p>
              <p className="text-xl font-bold text-[#171326] dark:text-white">{formatCurrency(data.totals.balance, currency)}</p>
            </div>
          </div>
        </div>

        {/* Filters and Search */}
        <div className="glass-card p-4 rounded-2xl space-y-4">
          <div className="flex flex-col md:flex-row gap-4 justify-between items-center">
            
            {/* Search */}
            <div className="relative w-full md:w-96">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#9691A3] dark:text-fintech-muted">
                <Search size={16} />
              </div>
              <input
                type="text"
                placeholder="Search transactions..."
                value={filters.search}
                onChange={handleSearchChange}
                className="w-full bg-white border border-[#E8E5F0] rounded-xl py-2 pl-10 pr-4 text-sm text-[#171326] placeholder:text-[#9691A3] dark:bg-white/5 dark:border-white/10 dark:text-white focus:outline-none focus:border-[#6D4AFF] focus:ring-2 focus:ring-[#6D4AFF]/20 dark:focus:ring-fintech-primary/50 dark:placeholder:text-fintech-muted"
              />
            </div>
            
            <button 
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-sm transition-colors border w-full md:w-auto justify-center ${showFilters ? 'bg-[#6D4AFF] text-white border-[#6D4AFF] dark:bg-fintech-primary dark:border-fintech-primary' : 'bg-white text-[#6B667A] border-[#E8E5F0] hover:bg-[#F8F7FF] hover:text-[#6D4AFF] dark:bg-white/5 dark:text-fintech-muted dark:border-white/10 dark:hover:bg-white/10 dark:hover:text-white'}`}
            >
              <Filter size={16} /> Filters
            </button>
          </div>

          {/* Expandable Filters */}
          {showFilters && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-[#E8E5F0] dark:border-white/10 animate-in fade-in slide-in-from-top-2">
              <div>
                <label className="block text-xs font-bold text-[#6B667A] dark:text-fintech-muted uppercase mb-1">Type</label>
                <select name="type" value={filters.type} onChange={handleFilterChange} className="w-full bg-white border border-[#E8E5F0] text-[#171326] focus:border-[#6D4AFF] focus:ring-2 focus:ring-[#6D4AFF]/20 dark:bg-white/5 dark:border-white/10 rounded-xl px-3 py-2 text-sm dark:text-white focus:outline-none appearance-none">
                  <option value="All" className="bg-white text-[#171326] dark:bg-[#160d24] dark:text-white">All Types</option>
                  <option value="income" className="bg-white text-[#171326] dark:bg-[#160d24] dark:text-white">Income</option>
                  <option value="expense" className="bg-white text-[#171326] dark:bg-[#160d24] dark:text-white">Expense</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#6B667A] dark:text-fintech-muted uppercase mb-1">Date Range</label>
                <select name="dateRange" value={filters.dateRange} onChange={handleFilterChange} className="w-full bg-white border border-[#E8E5F0] text-[#171326] focus:border-[#6D4AFF] focus:ring-2 focus:ring-[#6D4AFF]/20 dark:bg-white/5 dark:border-white/10 rounded-xl px-3 py-2 text-sm dark:text-white focus:outline-none appearance-none">
                  <option value="All" className="bg-white text-[#171326] dark:bg-[#160d24] dark:text-white">All Time</option>
                  <option value="Today" className="bg-white text-[#171326] dark:bg-[#160d24] dark:text-white">Today</option>
                  <option value="This Week" className="bg-white text-[#171326] dark:bg-[#160d24] dark:text-white">This Week</option>
                  <option value="This Month" className="bg-white text-[#171326] dark:bg-[#160d24] dark:text-white">This Month</option>
                  <option value="This Year" className="bg-white text-[#171326] dark:bg-[#160d24] dark:text-white">This Year</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#6B667A] dark:text-fintech-muted uppercase mb-1">Sort By</label>
                <select name="sortBy" value={filters.sortBy} onChange={handleFilterChange} className="w-full bg-white border border-[#E8E5F0] text-[#171326] focus:border-[#6D4AFF] focus:ring-2 focus:ring-[#6D4AFF]/20 dark:bg-white/5 dark:border-white/10 rounded-xl px-3 py-2 text-sm dark:text-white focus:outline-none appearance-none">
                  <option value="date" className="bg-white text-[#171326] dark:bg-[#160d24] dark:text-white">Date</option>
                  <option value="amount" className="bg-white text-[#171326] dark:bg-[#160d24] dark:text-white">Amount</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#6B667A] dark:text-fintech-muted uppercase mb-1">Order</label>
                <select name="sortOrder" value={filters.sortOrder} onChange={handleFilterChange} className="w-full bg-white border border-[#E8E5F0] text-[#171326] focus:border-[#6D4AFF] focus:ring-2 focus:ring-[#6D4AFF]/20 dark:bg-white/5 dark:border-white/10 rounded-xl px-3 py-2 text-sm dark:text-white focus:outline-none appearance-none">
                  <option value="desc" className="bg-white text-[#171326] dark:bg-[#160d24] dark:text-white">Descending (Newest/Highest)</option>
                  <option value="asc" className="bg-white text-[#171326] dark:bg-[#160d24] dark:text-white">Ascending (Oldest/Lowest)</option>
                </select>
              </div>
            </div>
          )}
        </div>

        {/* Transaction List */}
        <div className="glass-card p-4 rounded-2xl">
          <TransactionList 
            transactions={data.transactions} 
            loading={loading}
            onEdit={(tx) => { setEditTx(tx); setIsModalOpen(true); }}
            onDelete={(id) => setDeleteConfirm(id)}
          />

          {/* Pagination */}
          {!loading && data.pages > 1 && (
            <div className="flex justify-between items-center mt-6 pt-4 border-t border-[#E8E5F0] dark:border-white/5">
              <span className="text-sm text-[#6B667A] dark:text-fintech-muted">
                Showing page {data.page} of {data.pages} ({data.count} total)
              </span>
              <div className="flex gap-2">
                <button 
                  onClick={() => handlePageChange(data.page - 1)}
                  disabled={data.page === 1}
                  className="px-3 py-1 bg-[#F8F7FF] border border-[#E8E5F0] text-[#171326] hover:bg-[#F0EBFF] dark:bg-white/5 dark:border-transparent rounded-lg text-sm font-bold dark:text-white disabled:opacity-30 disabled:cursor-not-allowed dark:hover:bg-white/10"
                >
                  Prev
                </button>
                <button 
                  onClick={() => handlePageChange(data.page + 1)}
                  disabled={data.page === data.pages}
                  className="px-3 py-1 bg-[#F8F7FF] border border-[#E8E5F0] text-[#171326] hover:bg-[#F0EBFF] dark:bg-white/5 dark:border-transparent rounded-lg text-sm font-bold dark:text-white disabled:opacity-30 disabled:cursor-not-allowed dark:hover:bg-white/10"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>

      </div>

      <AddTransactionModal 
        isOpen={isModalOpen} 
        onClose={(refresh) => { setIsModalOpen(false); if(refresh) fetchData(); }} 
        initialData={editTx}
      />

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-[#171326]/35 dark:bg-black/60 backdrop-blur-sm" onClick={() => setDeleteConfirm(null)}></div>
          <div className="relative bg-white dark:bg-fintech-card border border-[#E8E5F0] dark:border-white/10 rounded-2xl p-6 w-full max-w-sm shadow-2xl animate-in fade-in zoom-in-95">
            <h3 className="text-xl font-bold text-[#171326] dark:text-white mb-2">Delete Transaction?</h3>
            <p className="text-sm text-[#6B667A] dark:text-fintech-muted mb-6">This action cannot be undone. Are you sure you want to proceed?</p>
            <div className="flex gap-3">
              <button 
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 py-2.5 rounded-xl font-bold text-[#171326] bg-[#F5F6FA] hover:bg-[#F8F7FF] border border-[#E8E5F0] dark:border-transparent dark:text-white dark:bg-white/5 dark:hover:bg-white/10 transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={handleDelete}
                className="flex-1 py-2.5 rounded-xl font-bold text-white bg-[#DC2626] hover:bg-red-700 transition-colors shadow-lg shadow-red-600/20"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

    </DashboardLayout>
  );
}
