import React, { useState } from 'react';
import { X, Save } from 'lucide-react';

export default function AddMoneyModal({ isOpen, onClose, goal, onSave }) {
    const [amount, setAmount] = useState('');

    if (!isOpen || !goal) return null;

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave(goal._id, Number(amount));
        setAmount('');
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose}></div>
            <div className="relative bg-fintech-card border border-white/10 rounded-2xl w-full max-w-sm shadow-2xl overflow-hidden flex flex-col">
                <div className="flex justify-between items-center p-6 border-b border-white/5">
                    <h3 className="text-xl font-bold text-white">Add to {goal.name}</h3>
                    <button onClick={onClose} className="text-fintech-muted hover:text-white transition-colors">
                        <X size={20} />
                    </button>
                </div>

                <div className="p-6">
                    <form id="addMoneyForm" onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-bold text-fintech-muted mb-2">Amount to Add</label>
                            <div className="relative">
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-fintech-muted">$</span>
                                <input
                                    type="number"
                                    required
                                    min="0.01"
                                    step="0.01"
                                    value={amount}
                                    onChange={(e) => setAmount(e.target.value)}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl pl-8 pr-4 py-3 text-white focus:outline-none focus:border-fintech-primary focus:ring-1 focus:ring-fintech-primary"
                                    placeholder="0.00"
                                />
                            </div>
                        </div>
                    </form>
                </div>

                <div className="p-6 border-t border-white/5 bg-white/[0.02]">
                    <button
                        type="submit"
                        form="addMoneyForm"
                        className="w-full flex items-center justify-center gap-2 py-3.5 bg-fintech-accent hover:bg-fintech-accent/90 text-fintech-dark rounded-xl font-bold transition-all shadow-lg shadow-fintech-accent/25"
                    >
                        <Save size={18} />
                        Add Funds
                    </button>
                </div>
            </div>
        </div>
    );
}
