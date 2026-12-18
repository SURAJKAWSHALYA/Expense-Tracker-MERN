import React, { useState } from 'react';
import { X, Save } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getCurrencySymbol } from '../utils/currency';

export default function AddMoneyModal({ isOpen, onClose, goal, onSave }) {
    const { user } = useAuth();
    const currencyPrefix = getCurrencySymbol(user?.currency || 'LKR');
    const isWidePrefix = currencyPrefix.length > 2;
    const [amount, setAmount] = useState('');

    if (!isOpen || !goal) return null;

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave(goal._id, Number(amount));
        setAmount('');
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="fixed inset-0 bg-[#171326]/35 dark:bg-black/60 backdrop-blur-sm" onClick={onClose}></div>
            <div className="relative bg-white dark:bg-fintech-card border border-[#E8E5F0] dark:border-white/10 rounded-2xl w-full max-w-sm shadow-2xl overflow-hidden flex flex-col">
                <div className="flex justify-between items-center p-6 border-b border-[#E8E5F0] dark:border-white/5">
                    <h3 className="text-xl font-bold text-[#171326] dark:text-white">Add to {goal.name}</h3>
                    <button onClick={onClose} className="text-[#9691A3] hover:text-[#171326] dark:text-fintech-muted dark:hover:text-white transition-colors">
                        <X size={20} />
                    </button>
                </div>

                <div className="p-6">
                    <form id="addMoneyForm" onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-bold text-[#6B667A] dark:text-fintech-muted mb-2">Amount to Add</label>
                            <div className="relative">
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xs font-bold text-[#9691A3] dark:text-fintech-muted">{currencyPrefix}</span>
                                <input
                                    type="number"
                                    required
                                    min="0.01"
                                    step="0.01"
                                    value={amount}
                                    onChange={(e) => setAmount(e.target.value)}
                                    className={`w-full bg-white dark:bg-white/5 border border-[#E8E5F0] dark:border-white/10 rounded-xl ${isWidePrefix ? 'pl-12' : 'pl-8'} pr-4 py-3 text-[#171326] dark:text-white focus:outline-none focus:border-[#6D4AFF] focus:ring-2 focus:ring-[#6D4AFF]/20 dark:focus:border-fintech-primary dark:focus:ring-1 dark:focus:ring-fintech-primary`}
                                    placeholder="0.00"
                                />
                            </div>
                        </div>
                    </form>
                </div>

                <div className="p-6 border-t border-[#E8E5F0] dark:border-white/5 bg-[#F8F7FF] dark:bg-white/[0.02]">
                    <button
                        type="submit"
                        form="addMoneyForm"
                        className="w-full flex items-center justify-center gap-2 py-3.5 bg-[#6D4AFF] hover:bg-[#5B38EB] text-white dark:bg-fintech-accent dark:hover:bg-fintech-accent/90 dark:text-fintech-dark rounded-xl font-bold transition-all shadow-lg shadow-[#6D4AFF]/20 dark:shadow-fintech-accent/25"
                    >
                        <Save size={18} />
                        Add Funds
                    </button>
                </div>
            </div>
        </div>
    );
}
