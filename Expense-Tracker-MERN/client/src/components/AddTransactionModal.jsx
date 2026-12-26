import React, { useState, useEffect } from 'react';
import { X, Tag, AlignLeft, Calendar, CreditCard } from 'lucide-react';
import { createTransaction, updateTransaction } from '../services/transactionService';
import { getCategories } from '../services/categoryService';
import { useAuth } from '../context/AuthContext';
import { getCurrencySymbol } from '../utils/currency';
import { enqueueTransactionDraft, getIsOnline } from '../native/offlineSync';

export default function AddTransactionModal({ isOpen, onClose, initialData = null }) {
  const { user } = useAuth();
  const currencyPrefix = getCurrencySymbol(user?.currency || 'LKR');
  const isWidePrefix = currencyPrefix.length > 2;
  const [availableCategories, setAvailableCategories] = useState([]);

  useEffect(() => {
    if (isOpen) {
      getCategories().then(setAvailableCategories).catch(() => {});
    }
  }, [isOpen]);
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
    setError(null);

    const parsedAmount = Number(formData.amount);
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setError('Please enter a valid amount greater than 0.');
      return;
    }
    if (!formData.title.trim()) {
      setError('Please enter a transaction title.');
      return;
    }
    if (!formData.category.trim()) {
      setError('Please select or enter a category.');
      return;
    }
    if (!formData.date || Number.isNaN(new Date(formData.date).getTime())) {
      setError('Please provide a valid date.');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        ...formData,
        title: formData.title.trim(),
        category: formData.category.trim(),
        amount: parsedAmount
      };

      if (initialData && initialData._id) {
        await updateTransaction(initialData._id, payload);
      } else if (!getIsOnline() && user?._id) {
        await enqueueTransactionDraft(user._id, payload);
      } else {
        await createTransaction(payload);
      }
      
      onClose(true); // pass true to indicate success/refresh needed
    } catch (err) {
      if (!err.response && !(initialData && initialData._id) && user?._id) {
        await enqueueTransactionDraft(user._id, {
          ...formData,
          title: formData.title.trim(),
          category: formData.category.trim(),
          amount: Number(formData.amount),
        }).catch(() => {});
        onClose(true);
        return;
      }
      setError(err.response?.data?.message || 'Error saving transaction');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-[#171326]/35 dark:bg-black/60 backdrop-blur-sm" onClick={() => onClose(false)} />
      
      <div className="relative w-full max-w-md max-h-[90dvh] overflow-y-auto custom-scrollbar bg-white dark:bg-fintech-card border border-[#E8E5F0] dark:border-white/10 rounded-[32px] shadow-2xl shadow-[#171326]/10 dark:shadow-fintech-primary/10 transform transition-all animate-in fade-in zoom-in-95 duration-200">
        
        <div className="p-6 sm:p-8">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-[#171326] dark:text-white">
              {initialData ? 'Edit Transaction' : 'New Transaction'}
            </h2>
            <button onClick={() => onClose(false)} className="p-2 bg-[#F8F7FF] dark:bg-white/5 rounded-full text-[#6B667A] hover:text-[#6D4AFF] dark:text-fintech-muted dark:hover:text-white transition-colors">
              <X size={20} />
            </button>
          </div>

          {error && <div className="mb-4 p-3 bg-red-50 dark:bg-red-100/10 text-[#DC2626] border border-[#DC2626]/20 rounded-xl text-sm">{error}</div>}

          <form onSubmit={handleSubmit} className="space-y-5">
            
            {/* Type Toggle */}
            <div className="flex p-1 bg-[#F5F6FA] border border-[#E8E5F0] dark:border-transparent dark:bg-white/5 rounded-2xl">
              <button
                type="button"
                onClick={() => setFormData({...formData, type: 'expense'})}
                className={`flex-1 py-2.5 rounded-xl font-medium transition-all ${formData.type === 'expense' ? 'bg-[#6D4AFF] text-white dark:bg-fintech-primary shadow-sm' : 'text-[#6B667A] dark:text-fintech-muted hover:text-[#6D4AFF] dark:hover:text-slate-300'}`}
              >
                Expense
              </button>
              <button
                type="button"
                onClick={() => setFormData({...formData, type: 'income'})}
                className={`flex-1 py-2.5 rounded-xl font-medium transition-all ${formData.type === 'income' ? 'bg-[#16A34A] text-white dark:bg-fintech-accent dark:text-fintech-dark shadow-sm' : 'text-[#6B667A] dark:text-fintech-muted hover:text-[#16A34A] dark:hover:text-slate-300'}`}
              >
                Income
              </button>
            </div>

            {/* Amount */}
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-sm font-bold text-[#9691A3] dark:text-fintech-muted group-focus-within:text-[#6D4AFF] dark:group-focus-within:text-fintech-accent">
                {currencyPrefix}
              </div>
              <input
                type="number"
                name="amount"
                value={formData.amount}
                onChange={handleChange}
                placeholder="0.00"
                required
                className={`w-full bg-white dark:bg-white/5 border border-[#E8E5F0] dark:border-white/5 rounded-2xl py-4 ${isWidePrefix ? 'pl-14' : 'pl-11'} pr-4 text-2xl font-bold text-[#171326] dark:text-white focus:outline-none focus:border-[#6D4AFF] focus:ring-2 focus:ring-[#6D4AFF]/20 dark:focus:ring-fintech-accent/30 transition-all placeholder:text-[#B8B4C2] dark:placeholder:text-fintech-muted/30`}
              />
            </div>

            {/* Title & Category */}
            <div className="grid grid-cols-2 gap-4">
              <div className="relative group col-span-2 sm:col-span-1">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-[#9691A3] dark:text-fintech-muted">
                  <AlignLeft size={16} />
                </div>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="Title"
                  required
                  className="w-full bg-white dark:bg-white/5 border border-[#E8E5F0] dark:border-white/5 rounded-2xl py-3 pl-10 pr-4 text-sm text-[#171326] dark:text-white focus:outline-none focus:border-[#6D4AFF] focus:ring-2 focus:ring-[#6D4AFF]/20 dark:focus:ring-fintech-accent/30 transition-all placeholder:text-[#9691A3] dark:placeholder:text-fintech-muted"
                />
              </div>
              
              <div className="relative group col-span-2 sm:col-span-1">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-[#9691A3] dark:text-fintech-muted">
                  <Tag size={16} />
                </div>
                <input
                  type="text"
                  name="category"
                  list="transaction-category-options"
                  value={formData.category}
                  onChange={handleChange}
                  placeholder="Category"
                  required
                  className="w-full bg-white dark:bg-white/5 border border-[#E8E5F0] dark:border-white/5 rounded-2xl py-3 pl-10 pr-4 text-sm text-[#171326] dark:text-white focus:outline-none focus:border-[#6D4AFF] focus:ring-2 focus:ring-[#6D4AFF]/20 dark:focus:ring-fintech-accent/30 transition-all placeholder:text-[#9691A3] dark:placeholder:text-fintech-muted"
                />
                <datalist id="transaction-category-options">
                  {availableCategories.map((c) => (
                    <option key={c._id} value={c.name} />
                  ))}
                </datalist>
              </div>
            </div>

            {/* Date & Payment Method */}
            <div className="grid grid-cols-2 gap-4">
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-[#9691A3] dark:text-fintech-muted">
                  <Calendar size={16} />
                </div>
                <input
                  type="date"
                  name="date"
                  value={formData.date}
                  onChange={handleChange}
                  required
                  className="w-full bg-white dark:bg-white/5 border border-[#E8E5F0] dark:border-white/5 rounded-2xl py-3 pl-10 pr-4 text-sm text-[#171326] dark:text-white focus:outline-none focus:border-[#6D4AFF] focus:ring-2 focus:ring-[#6D4AFF]/20 dark:focus:ring-fintech-accent/30 transition-all"
                />
              </div>

              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-[#9691A3] dark:text-fintech-muted">
                  <CreditCard size={16} />
                </div>
                <select
                  name="paymentMethod"
                  value={formData.paymentMethod}
                  onChange={handleChange}
                  className="w-full bg-white dark:bg-white/5 border border-[#E8E5F0] dark:border-white/5 rounded-2xl py-3 pl-10 pr-4 text-sm text-[#171326] dark:text-white focus:outline-none focus:border-[#6D4AFF] focus:ring-2 focus:ring-[#6D4AFF]/20 dark:focus:ring-fintech-accent/30 transition-all appearance-none"
                >
                  <option value="Card" className="bg-white text-[#171326] dark:bg-[#160d24] dark:text-white">Card</option>
                  <option value="Cash" className="bg-white text-[#171326] dark:bg-[#160d24] dark:text-white">Cash</option>
                  <option value="Bank Transfer" className="bg-white text-[#171326] dark:bg-[#160d24] dark:text-white">Bank Transfer</option>
                  <option value="Crypto" className="bg-white text-[#171326] dark:bg-[#160d24] dark:text-white">Crypto</option>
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
                className="w-4 h-4 rounded text-[#6D4AFF] focus:ring-[#6D4AFF]/20 bg-white border-[#E8E5F0] dark:bg-white/10 dark:border-white/20 accent-[#6D4AFF] dark:accent-fintech-accent"
              />
              <label htmlFor="isRecurring" className="text-sm font-medium text-[#171326] dark:text-slate-300 cursor-pointer">
                Set as recurring transaction
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-[#6D4AFF] hover:bg-[#5B38EB] dark:bg-fintech-accent dark:hover:bg-fintech-accent/90 text-white dark:text-fintech-dark font-bold rounded-2xl shadow-lg shadow-[#6D4AFF]/25 dark:shadow-fintech-accent/20 transition-all transform hover:scale-[1.02] disabled:opacity-70 disabled:hover:scale-100"
            >
              {loading ? 'Saving...' : 'Save Transaction'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
