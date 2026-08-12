import React, { useState, useEffect } from 'react';
import { X, DollarSign, Tag, AlignLeft, Calendar, CreditCard } from 'lucide-react';
import { createTransaction, updateTransaction } from '../services/transactionService';

export default function AddTransactionModal({ isOpen, onClose, initialData = null }) {
  const [formData, setFormData] = useState({
    title: '',
    amount: '',
    category: '',
    type: 'expense',
    date: new Date().toISOString().split('T')[0],
    paymentMethod: 'Card',
    description: '',
    isRecurring: false
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (initialData) {
      setFormData({
        title: initialData.title || '',
        amount: initialData.amount || '',
        category: initialData.category?.name || initialData.category || '',
        type: initialData.type || 'expense',
        date: initialData.date ? new Date(initialData.date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
        paymentMethod: initialData.paymentMethod || 'Card',
        description: initialData.description || '',
        isRecurring: initialData.isRecurring || false
      });
    } else {
      setFormData({
        title: '',
        amount: '',
        category: '',
        type: 'expense',
        date: new Date().toISOString().split('T')[0],
        paymentMethod: 'Card',
        description: '',
        isRecurring: false
      });
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const payload = {
        ...formData,
        amount: parseFloat(formData.amount)
      };

      if (initialData && initialData._id) {
        await updateTransaction(initialData._id, payload);
      } else {
        await createTransaction(payload);
      }
      
      onClose(true); // pass true to indicate success/refresh needed
    } catch (err) {
      setError(err.response?.data?.message || 'Error saving transaction');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => onClose(false)} />
      
      <div className="relative w-full max-w-md bg-white dark:bg-fintech-card rounded-[32px] shadow-2xl shadow-fintech-primary/10 overflow-hidden transform transition-all animate-in fade-in zoom-in-95 duration-200">
        
        <div className="p-6 sm:p-8">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-slate-800 dark:text-white">
              {initialData ? 'Edit Transaction' : 'New Transaction'}
            </h2>
            <button onClick={() => onClose(false)} className="p-2 bg-slate-100 dark:bg-white/5 rounded-full text-slate-500 hover:text-slate-800 dark:text-fintech-muted dark:hover:text-white transition-colors">
              <X size={20} />
            </button>
          </div>

          {error && <div className="mb-4 p-3 bg-red-100/10 text-red-500 border border-red-500/20 rounded-xl text-sm">{error}</div>}

          <form onSubmit={handleSubmit} className="space-y-5">
            
            {/* Type Toggle */}
            <div className="flex p-1 bg-slate-100 dark:bg-white/5 rounded-2xl">
              <button
                type="button"
                onClick={() => setFormData({...formData, type: 'expense'})}
                className={`flex-1 py-2.5 rounded-xl font-medium transition-all ${formData.type === 'expense' ? 'bg-white dark:bg-fintech-primary text-slate-800 dark:text-white shadow-sm' : 'text-slate-500 dark:text-fintech-muted hover:text-slate-700 dark:hover:text-slate-300'}`}
              >
                Expense
              </button>
              <button
                type="button"
                onClick={() => setFormData({...formData, type: 'income'})}
                className={`flex-1 py-2.5 rounded-xl font-medium transition-all ${formData.type === 'income' ? 'bg-white dark:bg-fintech-accent text-slate-800 dark:text-fintech-dark shadow-sm' : 'text-slate-500 dark:text-fintech-muted hover:text-slate-700 dark:hover:text-slate-300'}`}
              >
                Income
              </button>
            </div>

            {/* Amount */}
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 dark:text-fintech-muted group-focus-within:text-fintech-primary dark:group-focus-within:text-fintech-accent">
                <DollarSign size={20} />
              </div>
              <input
                type="number"
                name="amount"
                value={formData.amount}
                onChange={handleChange}
                placeholder="0.00"
                required
                className="w-full bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/5 rounded-2xl py-4 pl-11 pr-4 text-2xl font-bold text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-fintech-primary/20 dark:focus:ring-fintech-accent/30 transition-all placeholder:text-slate-300 dark:placeholder:text-fintech-muted/30"
              />
            </div>

            {/* Title & Category */}
            <div className="grid grid-cols-2 gap-4">
              <div className="relative group col-span-2 sm:col-span-1">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 dark:text-fintech-muted">
                  <AlignLeft size={16} />
                </div>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="Title"
                  required
                  className="w-full bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/5 rounded-2xl py-3 pl-10 pr-4 text-sm text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-fintech-primary/20 dark:focus:ring-fintech-accent/30 transition-all placeholder:text-slate-400 dark:placeholder:text-fintech-muted"
                />
              </div>
              
              <div className="relative group col-span-2 sm:col-span-1">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 dark:text-fintech-muted">
                  <Tag size={16} />
                </div>
                <input
                  type="text"
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  placeholder="Category"
                  required
                  className="w-full bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/5 rounded-2xl py-3 pl-10 pr-4 text-sm text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-fintech-primary/20 dark:focus:ring-fintech-accent/30 transition-all placeholder:text-slate-400 dark:placeholder:text-fintech-muted"
                />
              </div>
            </div>

            {/* Date & Payment Method */}
            <div className="grid grid-cols-2 gap-4">
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 dark:text-fintech-muted">
                  <Calendar size={16} />
                </div>
                <input
                  type="date"
                  name="date"
                  value={formData.date}
                  onChange={handleChange}
                  required
                  className="w-full bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/5 rounded-2xl py-3 pl-10 pr-4 text-sm text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-fintech-primary/20 dark:focus:ring-fintech-accent/30 transition-all"
                />
              </div>

              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 dark:text-fintech-muted">
                  <CreditCard size={16} />
                </div>
                <select
                  name="paymentMethod"
                  value={formData.paymentMethod}
                  onChange={handleChange}
                  className="w-full bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/5 rounded-2xl py-3 pl-10 pr-4 text-sm text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-fintech-primary/20 dark:focus:ring-fintech-accent/30 transition-all appearance-none"
                >
                  <option value="Card" className="text-slate-800">Card</option>
                  <option value="Cash" className="text-slate-800">Cash</option>
                  <option value="Bank Transfer" className="text-slate-800">Bank Transfer</option>
                  <option value="Crypto" className="text-slate-800">Crypto</option>
                </select>
              </div>
            </div>

            <div className="flex items-center gap-3 pl-1">
              <input
                type="checkbox"
                id="isRecurring"
                name="isRecurring"
                checked={formData.isRecurring}
                onChange={handleChange}
                className="w-4 h-4 rounded text-fintech-primary focus:ring-fintech-primary/20 bg-slate-50 border-slate-200 dark:bg-white/10 dark:border-white/20 accent-fintech-accent"
              />
              <label htmlFor="isRecurring" className="text-sm font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
                Set as recurring transaction
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-fintech-primary hover:bg-fintech-primary/90 dark:bg-fintech-accent dark:hover:bg-fintech-accent/90 text-white dark:text-fintech-dark font-bold rounded-2xl shadow-lg shadow-fintech-primary/30 dark:shadow-fintech-accent/20 transition-all transform hover:scale-[1.02] disabled:opacity-70 disabled:hover:scale-100"
            >
              {loading ? 'Saving...' : 'Save Transaction'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
