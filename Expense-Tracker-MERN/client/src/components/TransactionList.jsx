import React, { useState } from 'react';
import { Edit2, Trash2, ArrowUp, ArrowDown, Eye, CreditCard, Banknote, Landmark, Smartphone, Receipt } from 'lucide-react';
import TransactionDetailsModal from './TransactionDetailsModal';

export default function TransactionList({ transactions, onEdit, onDelete, loading }) {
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
          <div key={i} className="h-16 bg-white/5 animate-pulse rounded-2xl"></div>
        ))}
      </div>
    );
  }

  if (!transactions || transactions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-fintech-muted">
        <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mb-4">
          <Receipt size={32} />
        </div>
        <p className="text-lg font-medium text-white mb-1">No transactions found</p>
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
            <tr className="border-b border-white/5 text-fintech-muted text-xs uppercase tracking-wider">
              <th className="pb-3 pl-4 font-semibold">Date</th>
              <th className="pb-3 font-semibold">Description</th>
              <th className="pb-3 font-semibold">Category</th>
              <th className="pb-3 font-semibold">Payment</th>
              <th className="pb-3 font-semibold text-right">Amount</th>
              <th className="pb-3 font-semibold text-center">Status</th>
              <th className="pb-3 pr-4 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {transactions.map(tx => (
              <tr key={tx._id} className="hover:bg-white/5 transition-colors group">
                <td className="py-4 pl-4 text-sm text-slate-300">
                  {new Date(tx.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                </td>
                <td className="py-4">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-xl ${tx.type === 'income' ? 'bg-fintech-accent/10 text-fintech-accent' : 'bg-fintech-primary/10 text-fintech-primary'}`}>
                      {tx.type === 'income' ? <ArrowUp size={16} /> : <ArrowDown size={16} />}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-white cursor-pointer hover:text-fintech-accent transition-colors" onClick={() => setSelectedTx(tx)}>
                        {tx.title}
                      </p>
                      {tx.description && <p className="text-xs text-fintech-muted truncate max-w-[200px]">{tx.description}</p>}
                    </div>
                  </div>
                </td>
                <td className="py-4 text-sm text-slate-300 capitalize">
                  <span className="px-2.5 py-1 bg-white/5 rounded-lg border border-white/5">{tx.category?.name || 'General'}</span>
                </td>
                <td className="py-4 text-sm text-fintech-muted">
                  <div className="flex items-center gap-1.5">
                    {getPaymentIcon(tx.paymentMethod)}
                    {tx.paymentMethod}
                  </div>
                </td>
                <td className={`py-4 text-sm font-bold text-right ${tx.type === 'income' ? 'text-fintech-accent' : 'text-white'}`}>
                  {tx.type === 'income' ? '+' : '-'}${tx.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </td>
                <td className="py-4 text-center">
                  <span className={`text-[10px] uppercase font-bold tracking-wider px-2 py-1 rounded-full ${tx.status === 'completed' ? 'bg-green-500/10 text-green-400' : 'bg-yellow-500/10 text-yellow-400'}`}>
                    {tx.status}
                  </span>
                </td>
                <td className="py-4 pr-4 text-right">
                  <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => setSelectedTx(tx)} className="p-1.5 text-fintech-muted hover:text-white bg-white/5 rounded-lg transition-colors" title="View Details">
                      <Eye size={16} />
                    </button>
                    <button onClick={() => onEdit(tx)} className="p-1.5 text-fintech-muted hover:text-fintech-primary bg-white/5 rounded-lg transition-colors" title="Edit">
                      <Edit2 size={16} />
                    </button>
                    <button onClick={() => onDelete(tx._id)} className="p-1.5 text-fintech-muted hover:text-red-400 bg-white/5 rounded-lg transition-colors" title="Delete">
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
          <div key={tx._id} className="bg-white/5 border border-white/5 p-4 rounded-2xl hover:bg-white/10 transition-colors">
            <div className="flex justify-between items-start mb-3">
              <div className="flex items-center gap-3" onClick={() => setSelectedTx(tx)}>
                <div className={`p-2.5 rounded-xl ${tx.type === 'income' ? 'bg-fintech-accent/10 text-fintech-accent' : 'bg-fintech-primary/10 text-fintech-primary'}`}>
                  {tx.type === 'income' ? <ArrowUp size={18} /> : <ArrowDown size={18} />}
                </div>
                <div>
                  <p className="text-sm font-bold text-white">{tx.title}</p>
                  <p className="text-[10px] text-fintech-muted mt-0.5">{new Date(tx.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</p>
                </div>
              </div>
              <span className={`font-bold ${tx.type === 'income' ? 'text-fintech-accent' : 'text-white'}`}>
                {tx.type === 'income' ? '+' : '-'}${tx.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </span>
            </div>
            
            <div className="flex justify-between items-center mt-3 pt-3 border-t border-white/5">
              <div className="flex gap-2">
                <span className="text-[10px] bg-white/5 px-2 py-1 rounded-md text-slate-300 capitalize">{tx.category?.name || 'General'}</span>
                <span className="text-[10px] bg-white/5 px-2 py-1 rounded-md text-slate-300 flex items-center gap-1">
                  {getPaymentIcon(tx.paymentMethod)} {tx.paymentMethod}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <button onClick={() => onEdit(tx)} className="text-fintech-muted hover:text-fintech-primary transition-colors">
                  <Edit2 size={14} />
                </button>
                <button onClick={() => onDelete(tx._id)} className="text-fintech-muted hover:text-red-400 transition-colors">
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
