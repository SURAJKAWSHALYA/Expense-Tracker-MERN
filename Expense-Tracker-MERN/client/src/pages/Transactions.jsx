import React, { useState, useEffect } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import { getTransactions, deleteTransaction } from '../services/transactionService';
import TransactionList from '../components/TransactionList';
import AddTransactionModal from '../components/AddTransactionModal';
import { Download, Filter, Plus, Search, ArrowUp, ArrowDown, Wallet, Hash } from 'lucide-react';

export default function Transactions() {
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
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
          <div>
            <h1 className="text-3xl font-black tracking-tight text-white">Transactions</h1>
            <p className="text-fintech-muted mt-1">Manage and track all your financial activity.</p>
          </div>
          <div className="flex flex-wrap gap-2 w-full md:w-auto">
            <button 
              onClick={() => { setEditTx(null); setIsModalOpen(true); }}
              className="flex-1 md:flex-none items-center justify-center gap-2 px-4 py-2 bg-fintech-primary hover:bg-fintech-primary/90 text-white rounded-xl font-bold transition-all"
            >
              <Plus size={16} /> Add 
            </button>
            <button 
              onClick={exportCSV}
              className="flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2 bg-white/5 border border-white/10 hover:bg-white/10 text-white rounded-xl font-bold transition-all"
            >
              <Download size={16} /> Export
            </button>
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="glass-card p-4 rounded-2xl flex items-center gap-4">
            <div className="p-3 bg-white/5 text-slate-300 rounded-xl"><Hash size={20} /></div>
            <div>
              <p className="text-xs text-fintech-muted font-bold uppercase tracking-wider">Total</p>
              <p className="text-xl font-bold text-white">{data.count}</p>
            </div>
          </div>
          <div className="glass-card p-4 rounded-2xl flex items-center gap-4">
            <div className="p-3 bg-fintech-accent/10 text-fintech-accent rounded-xl"><ArrowUp size={20} /></div>
            <div>
              <p className="text-xs text-fintech-muted font-bold uppercase tracking-wider">Income</p>
              <p className="text-xl font-bold text-fintech-accent">${data.totals.income.toLocaleString()}</p>
            </div>
          </div>
          <div className="glass-card p-4 rounded-2xl flex items-center gap-4">
            <div className="p-3 bg-fintech-primary/10 text-fintech-primary rounded-xl"><ArrowDown size={20} /></div>
            <div>
              <p className="text-xs text-fintech-muted font-bold uppercase tracking-wider">Expenses</p>
              <p className="text-xl font-bold text-white">${data.totals.expense.toLocaleString()}</p>
            </div>
          </div>
          <div className="glass-card p-4 rounded-2xl flex items-center gap-4">
            <div className="p-3 bg-white/10 text-white rounded-xl"><Wallet size={20} /></div>
            <div>
              <p className="text-xs text-fintech-muted font-bold uppercase tracking-wider">Net</p>
              <p className="text-xl font-bold text-white">${data.totals.balance.toLocaleString()}</p>
            </div>
          </div>
        </div>

        {/* Filters and Search */}
        <div className="glass-card p-4 rounded-2xl space-y-4">
          <div className="flex flex-col md:flex-row gap-4 justify-between items-center">
            
            {/* Search */}
            <div className="relative w-full md:w-96">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-fintech-muted">
                <Search size={16} />
              </div>
              <input
                type="text"
                placeholder="Search transactions..."
                value={filters.search}
                onChange={handleSearchChange}
                className="w-full bg-white/5 border border-white/10 rounded-xl py-2 pl-10 pr-4 text-sm text-white focus:outline-none focus:ring-2 focus:ring-fintech-primary/50 placeholder:text-fintech-muted"
              />
            </div>
            
            <button 
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-sm transition-colors border w-full md:w-auto justify-center ${showFilters ? 'bg-fintech-primary text-white border-fintech-primary' : 'bg-white/5 text-fintech-muted border-white/10 hover:bg-white/10 hover:text-white'}`}
            >
              <Filter size={16} /> Filters
            </button>
          </div>

          {/* Expandable Filters */}
          {showFilters && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-white/10 animate-in fade-in slide-in-from-top-2">
              <div>
                <label className="block text-xs font-bold text-fintech-muted uppercase mb-1">Type</label>
                <select name="type" value={filters.type} onChange={handleFilterChange} className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm text-white focus:outline-none appearance-none">
                  <option value="All" className="text-slate-800">All Types</option>
                  <option value="income" className="text-slate-800">Income</option>
                  <option value="expense" className="text-slate-800">Expense</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-fintech-muted uppercase mb-1">Date Range</label>
                <select name="dateRange" value={filters.dateRange} onChange={handleFilterChange} className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm text-white focus:outline-none appearance-none">
                  <option value="All" className="text-slate-800">All Time</option>
                  <option value="Today" className="text-slate-800">Today</option>
                  <option value="This Week" className="text-slate-800">This Week</option>
                  <option value="This Month" className="text-slate-800">This Month</option>
                  <option value="This Year" className="text-slate-800">This Year</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-fintech-muted uppercase mb-1">Sort By</label>
                <select name="sortBy" value={filters.sortBy} onChange={handleFilterChange} className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm text-white focus:outline-none appearance-none">
                  <option value="date" className="text-slate-800">Date</option>
                  <option value="amount" className="text-slate-800">Amount</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-fintech-muted uppercase mb-1">Order</label>
                <select name="sortOrder" value={filters.sortOrder} onChange={handleFilterChange} className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm text-white focus:outline-none appearance-none">
                  <option value="desc" className="text-slate-800">Descending (Newest/Highest)</option>
                  <option value="asc" className="text-slate-800">Ascending (Oldest/Lowest)</option>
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
            <div className="flex justify-between items-center mt-6 pt-4 border-t border-white/5">
              <span className="text-sm text-fintech-muted">
                Showing page {data.page} of {data.pages} ({data.count} total)
              </span>
              <div className="flex gap-2">
                <button 
                  onClick={() => handlePageChange(data.page - 1)}
                  disabled={data.page === 1}
                  className="px-3 py-1 bg-white/5 rounded-lg text-sm font-bold text-white disabled:opacity-30 disabled:cursor-not-allowed hover:bg-white/10"
                >
                  Prev
                </button>
                <button 
                  onClick={() => handlePageChange(data.page + 1)}
                  disabled={data.page === data.pages}
                  className="px-3 py-1 bg-white/5 rounded-lg text-sm font-bold text-white disabled:opacity-30 disabled:cursor-not-allowed hover:bg-white/10"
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
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setDeleteConfirm(null)}></div>
          <div className="relative bg-fintech-card border border-white/10 rounded-2xl p-6 w-full max-w-sm shadow-2xl animate-in fade-in zoom-in-95">
            <h3 className="text-xl font-bold text-white mb-2">Delete Transaction?</h3>
            <p className="text-sm text-fintech-muted mb-6">This action cannot be undone. Are you sure you want to proceed?</p>
            <div className="flex gap-3">
              <button 
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 py-2.5 rounded-xl font-bold text-white bg-white/5 hover:bg-white/10 transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={handleDelete}
                className="flex-1 py-2.5 rounded-xl font-bold text-white bg-red-500/80 hover:bg-red-500 transition-colors shadow-lg shadow-red-500/20"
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
