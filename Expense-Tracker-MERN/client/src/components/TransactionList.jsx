import React, { useState } from 'react';
import { Edit2, Trash2, ArrowUp, ArrowDown, Eye, CreditCard, Banknote, Landmark, Smartphone, Receipt } from 'lucide-react';
import TransactionDetailsModal from './TransactionDetailsModal';
import MotionIllustration from './ui/MotionIllustration';
import { useAuth } from '../context/AuthContext';
import { formatCurrency } from '../utils/currency';

export default function TransactionList({ transactions, onEdit, onDelete, loading }) {
  const { user } = useAuth();
  const currency = user?.currency || 'LKR';
  const [selectedTx, setSelectedTx] = useState(null);

  const getPaymentIcon = (method) => {
    switch(method?.toLowerCase()) {
      case 'card': return <CreditCard size={14} />;
      case 'bank transfer': return <Landmark size={14} />;
      case 'online payment': return <Smartphone size={14} />;
      default: return <Banknote size={14} />;
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        {[1,2,3,4,5].map(i => (
          <div key={i} className="h-16 bg-[#F0EBFF]/70 dark:bg-white/5 animate-pulse rounded-2xl"></div>
        ))}
      </div>
    );
  }

  if (!transactions || transactions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-[#6B667A] dark:text-fintech-muted text-center px-4">
        <MotionIllustration
          src="/assets/illustrations/empty-transactions.png"
          alt="No transactions found"
          preset="empty"
          glow="violet"
          className="h-32 w-32 mb-4"
        />
        <p className="text-lg font-medium text-[#171326] dark:text-white mb-1">No transactions found</p>
        <p className="text-sm">Try adjusting your filters or add a new transaction.</p>
      </div>
    );
  }

  return (
    <>
      {/* Desktop Table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#E8E5F0] dark:border-white/5 text-[#6B667A] dark:text-fintech-muted text-xs uppercase tracking-wider">
              <th className="pb-3 pl-4 font-semibold">Date</th>
              <th className="pb-3 font-semibold">Description</th>
              <th className="pb-3 font-semibold">Category</th>
              <th className="pb-3 font-semibold">Payment</th>
              <th className="pb-3 font-semibold text-right">Amount</th>
              <th className="pb-3 font-semibold text-center">Status</th>
              <th className="pb-3 pr-4 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E8E5F0] dark:divide-white/5">
            {transactions.map(tx => (
              <tr key={tx._id} className="hover:bg-[#F8F7FF] dark:hover:bg-white/5 transition-colors group">
                <td className="py-4 pl-4 text-sm text-[#6B667A] dark:text-slate-300">
                  {new Date(tx.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                </td>
                <td className="py-4">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-xl ${tx.type === 'income' ? 'bg-[#ECFCCB] text-[#16A34A] dark:bg-fintech-accent/10 dark:text-fintech-accent' : 'bg-[#F0EBFF] text-[#6D4AFF] dark:bg-fintech-primary/10 dark:text-fintech-primary'}`}>
                      {tx.type === 'income' ? <ArrowUp size={16} /> : <ArrowDown size={16} />}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <p className="text-sm font-bold text-[#171326] dark:text-white cursor-pointer hover:text-[#6D4AFF] dark:hover:text-fintech-accent transition-colors" onClick={() => setSelectedTx(tx)}>
                          {tx.title}
                        </p>
                        {tx.isRecurring && (
                          <span className="px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider bg-[#F0EBFF] text-[#6D4AFF] dark:bg-fintech-primary/20 dark:text-indigo-300">
                            Recurring
                          </span>
                        )}
                      </div>
                      {tx.description && <p className="text-xs text-[#6B667A] dark:text-fintech-muted truncate max-w-[200px]">{tx.description}</p>}
                    </div>
                  </div>
                </td>
                <td className="py-4 text-sm text-[#6B667A] dark:text-slate-300 capitalize">
                  <span className="px-2.5 py-1 bg-[#F8F7FF] dark:bg-white/5 rounded-lg border border-[#E8E5F0] dark:border-white/5">{tx.category?.name || 'General'}</span>
                </td>
                <td className="py-4 text-sm text-[#6B667A] dark:text-fintech-muted">
                  <div className="flex items-center gap-1.5">
                    {getPaymentIcon(tx.paymentMethod)}
                    {tx.paymentMethod}
                  </div>
                </td>
                <td className={`py-4 text-sm font-bold text-right ${tx.type === 'income' ? 'text-[#16A34A] dark:text-fintech-accent' : 'text-[#171326] dark:text-white'}`}>
                  {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount, currency, { minimumFractionDigits: 2 })}
                </td>
                <td className="py-4 text-center">
                  <span className={`text-[10px] uppercase font-bold tracking-wider px-2 py-1 rounded-full ${tx.status === 'completed' ? 'bg-[#F0FDF4] text-[#16A34A] dark:bg-green-500/10 dark:text-green-400' : 'bg-[#FEF9C3] text-[#D97706] dark:bg-yellow-500/10 dark:text-yellow-400'}`}>
                    {tx.status}
                  </span>
                </td>
                <td className="py-4 pr-4 text-right">
                  <div className="flex items-center justify-end gap-2 opacity-80 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity">
                    <button onClick={() => setSelectedTx(tx)} className="p-1.5 text-[#6B667A] hover:text-[#171326] bg-[#F5F6FA] dark:text-fintech-muted dark:hover:text-white dark:bg-white/5 rounded-lg transition-colors" title="View Details">
                      <Eye size={16} />
                    </button>
                    <button onClick={() => onEdit(tx)} className="p-1.5 text-[#6B667A] hover:text-[#6D4AFF] bg-[#F5F6FA] dark:text-fintech-muted dark:hover:text-fintech-primary dark:bg-white/5 rounded-lg transition-colors" title="Edit">
                      <Edit2 size={16} />
                    </button>
                    <button onClick={() => onDelete(tx._id)} className="p-1.5 text-[#6B667A] hover:text-[#DC2626] bg-[#F5F6FA] dark:text-fintech-muted dark:hover:text-red-400 dark:bg-white/5 rounded-lg transition-colors" title="Delete">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden space-y-3">
        {transactions.map(tx => (
          <div key={tx._id} className="bg-[#F8F7FF] border border-[#E8E5F0] hover:bg-[#F0EBFF]/50 dark:bg-white/5 dark:border-white/5 p-4 rounded-2xl dark:hover:bg-white/10 transition-colors">
            <div className="flex justify-between items-start mb-3">
              <div className="flex items-center gap-3" onClick={() => setSelectedTx(tx)}>
                <div className={`p-2.5 rounded-xl ${tx.type === 'income' ? 'bg-[#ECFCCB] text-[#16A34A] dark:bg-fintech-accent/10 dark:text-fintech-accent' : 'bg-[#F0EBFF] text-[#6D4AFF] dark:bg-fintech-primary/10 dark:text-fintech-primary'}`}>
                  {tx.type === 'income' ? <ArrowUp size={18} /> : <ArrowDown size={18} />}
                </div>
                <div>
                  <p className="text-sm font-bold text-[#171326] dark:text-white">{tx.title}</p>
                  <p className="text-[10px] text-[#6B667A] dark:text-fintech-muted mt-0.5">{new Date(tx.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</p>
                </div>
              </div>
              <span className={`font-bold ${tx.type === 'income' ? 'text-[#16A34A] dark:text-fintech-accent' : 'text-[#171326] dark:text-white'}`}>
                {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount, currency, { minimumFractionDigits: 2 })}
              </span>
            </div>
            
            <div className="flex justify-between items-center mt-3 pt-3 border-t border-[#E8E5F0] dark:border-white/5">
              <div className="flex gap-2">
                <span className="text-[10px] bg-white border border-[#E8E5F0] dark:border-transparent dark:bg-white/5 px-2 py-1 rounded-md text-[#6B667A] dark:text-slate-300 capitalize">{tx.category?.name || 'General'}</span>
                <span className="text-[10px] bg-white border border-[#E8E5F0] dark:border-transparent dark:bg-white/5 px-2 py-1 rounded-md text-[#6B667A] dark:text-slate-300 flex items-center gap-1">
                  {getPaymentIcon(tx.paymentMethod)} {tx.paymentMethod}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <button onClick={() => onEdit(tx)} className="text-[#6B667A] hover:text-[#6D4AFF] dark:text-fintech-muted dark:hover:text-fintech-primary transition-colors">
                  <Edit2 size={14} />
                </button>
                <button onClick={() => onDelete(tx._id)} className="text-[#6B667A] hover:text-[#DC2626] dark:text-fintech-muted dark:hover:text-red-400 transition-colors">
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {selectedTx && (
        <TransactionDetailsModal 
          isOpen={!!selectedTx} 
          onClose={() => setSelectedTx(null)} 
          transaction={selectedTx} 
        />
      )}
    </>
  );
}
