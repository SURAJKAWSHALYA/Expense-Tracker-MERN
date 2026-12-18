import React from 'react';
import { X, Calendar, AlignLeft, Tag, CreditCard, Clock, RefreshCw } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { formatCurrency } from '../utils/currency';

export default function TransactionDetailsModal({ isOpen, onClose, transaction }) {
  const { user } = useAuth();
  const currency = user?.currency || 'LKR';
  if (!isOpen || !transaction) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-[#171326]/35 dark:bg-black/60 backdrop-blur-sm" onClick={onClose} />
      
      <div className="relative w-full max-w-md bg-white dark:bg-fintech-card border border-[#E8E5F0] dark:border-white/10 rounded-[32px] shadow-2xl shadow-[#171326]/10 dark:shadow-fintech-primary/10 overflow-hidden transform transition-all animate-in fade-in zoom-in-95 duration-200">
        
        <div className="p-6 sm:p-8">
          <div className="flex justify-between items-start mb-6">
            <div>
              <span className={`text-[10px] font-bold tracking-widest uppercase px-2 py-1 rounded-full ${transaction.type === 'income' ? 'bg-[#ECFCCB] text-[#16A34A] dark:bg-fintech-accent/20 dark:text-fintech-accent' : 'bg-[#F0EBFF] text-[#6D4AFF] dark:bg-fintech-primary/20 dark:text-fintech-primary'}`}>
                {transaction.type}
              </span>
              <h2 className="text-2xl font-bold text-[#171326] dark:text-white mt-2">{transaction.title}</h2>
            </div>
            <button onClick={onClose} className="p-2 bg-[#F8F7FF] dark:bg-white/5 rounded-full text-[#6B667A] hover:text-[#6D4AFF] dark:text-fintech-muted dark:hover:text-white transition-colors">
              <X size={20} />
            </button>
          </div>

          <div className="flex items-baseline gap-1 mb-8">
            <span className={`text-4xl font-black ${transaction.type === 'income' ? 'text-[#16A34A] dark:text-fintech-accent' : 'text-[#171326] dark:text-white'}`}>
              {transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount, currency, { minimumFractionDigits: 2 })}
            </span>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-[#F8F7FF] border border-[#E8E5F0] dark:border-transparent dark:bg-white/5 rounded-2xl">
              <div className="flex items-center gap-3 text-[#6B667A] dark:text-fintech-muted">
                <Calendar size={18} />
                <span className="text-sm">Date</span>
              </div>
              <span className="text-sm font-medium text-[#171326] dark:text-white">
                {new Date(transaction.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
              </span>
            </div>

            <div className="flex items-center justify-between p-3 bg-[#F8F7FF] border border-[#E8E5F0] dark:border-transparent dark:bg-white/5 rounded-2xl">
              <div className="flex items-center gap-3 text-[#6B667A] dark:text-fintech-muted">
                <Tag size={18} />
                <span className="text-sm">Category</span>
              </div>
              <span className="text-sm font-medium text-[#171326] dark:text-white capitalize">
                {transaction.category?.name || 'General'}
              </span>
            </div>

            <div className="flex items-center justify-between p-3 bg-[#F8F7FF] border border-[#E8E5F0] dark:border-transparent dark:bg-white/5 rounded-2xl">
              <div className="flex items-center gap-3 text-[#6B667A] dark:text-fintech-muted">
                <CreditCard size={18} />
                <span className="text-sm">Payment Method</span>
              </div>
              <span className="text-sm font-medium text-[#171326] dark:text-white">
                {transaction.paymentMethod}
              </span>
            </div>
            
            {transaction.isRecurring && (
              <div className="flex items-center justify-between p-3 bg-[#F8F7FF] border border-[#E8E5F0] dark:border-transparent dark:bg-white/5 rounded-2xl">
                <div className="flex items-center gap-3 text-[#6B667A] dark:text-fintech-muted">
                  <RefreshCw size={18} />
                  <span className="text-sm">Recurring</span>
                </div>
                <span className="text-sm font-medium text-[#171326] dark:text-white">Yes</span>
              </div>
            )}

            {transaction.description && (
              <div className="p-3 bg-[#F8F7FF] border border-[#E8E5F0] dark:border-transparent dark:bg-white/5 rounded-2xl">
                <div className="flex items-center gap-3 text-[#6B667A] dark:text-fintech-muted mb-2">
                  <AlignLeft size={18} />
                  <span className="text-sm">Description</span>
                </div>
                <p className="text-sm text-[#171326] dark:text-white leading-relaxed">
                  {transaction.description}
                </p>
              </div>
            )}

            <div className="flex justify-between items-center px-2 pt-4 mt-2 border-t border-[#E8E5F0] dark:border-white/5">
              <div className="flex items-center gap-2 text-xs text-[#9691A3] dark:text-fintech-muted/50">
                <Clock size={12} />
                <span>Created {new Date(transaction.createdAt).toLocaleDateString()}</span>
              </div>
              {transaction.status && (
                 <span className={`text-[10px] uppercase font-bold tracking-wider px-2 py-1 rounded-full ${transaction.status === 'completed' ? 'bg-green-500/10 text-green-400' : 'bg-yellow-500/10 text-yellow-400'}`}>
                    {transaction.status}
                 </span>
              )}
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
