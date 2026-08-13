import React, { useState, useEffect } from 'react';
import { X, Save } from 'lucide-react';
import { getCategories } from '../services/categoryService';

export default function BudgetModal({ isOpen, onClose, initialData, onSave }) {
    const [name, setName] = useState('');
    const [category, setCategory] = useState('');
    const [limitAmount, setLimitAmount] = useState('');
    const [period, setPeriod] = useState('monthly');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [alertPercentage, setAlertPercentage] = useState(80);
    const [categories, setCategories] = useState([]);

    useEffect(() => {
        if (isOpen) {
            getCategories().then(setCategories).catch(console.error);
        }
    }, [isOpen]);

    useEffect(() => {
        if (initialData) {
            setName(initialData.name || '');
            setCategory(initialData.category?._id || initialData.category || '');
            setLimitAmount(initialData.limitAmount || '');
            setPeriod(initialData.period || 'monthly');
            setStartDate(initialData.startDate ? new Date(initialData.startDate).toISOString().split('T')[0] : '');
            setEndDate(initialData.endDate ? new Date(initialData.endDate).toISOString().split('T')[0] : '');
            setAlertPercentage(initialData.alertPercentage || 80);
        } else {
            setName('');
            setCategory('');
            setLimitAmount('');
            setPeriod('monthly');
            
            const start = new Date();
            start.setDate(1);
            setStartDate(start.toISOString().split('T')[0]);
            
            const end = new Date(start.getFullYear(), start.getMonth() + 1, 0);
            setEndDate(end.toISOString().split('T')[0]);
            
            setAlertPercentage(80);
        }
    }, [initialData, isOpen]);

    if (!isOpen) return null;

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave({ 
            name, 
            category, 
            limitAmount: Number(limitAmount), 
            period, 
            startDate, 
            endDate, 
            alertPercentage: Number(alertPercentage) 
        });
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose}></div>
            <div className="relative bg-fintech-card border border-white/10 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
                <div className="flex justify-between items-center p-6 border-b border-white/5">
                    <h3 className="text-xl font-bold text-white">{initialData ? 'Edit Budget' : 'New Budget'}</h3>
                    <button onClick={onClose} className="text-fintech-muted hover:text-white transition-colors">
                        <X size={20} />
                    </button>
                </div>

                <div className="p-6 overflow-y-auto custom-scrollbar flex-1">
                    <form id="budgetForm" onSubmit={handleSubmit} className="space-y-5">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div className="md:col-span-2">
                                <label className="block text-sm font-bold text-fintech-muted mb-2">Budget Name</label>
                                <input
                                    type="text"
                                    required
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-fintech-primary focus:ring-1 focus:ring-fintech-primary"
                                    placeholder="e.g. Monthly Groceries"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-fintech-muted mb-2">Category</label>
                                <select
                                    required
                                    value={category}
                                    onChange={(e) => setCategory(e.target.value)}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-fintech-primary focus:ring-1 focus:ring-fintech-primary appearance-none"
                                >
                                    <option value="" className="text-slate-800">Select Category...</option>
                                    {categories.map(c => (
                                        <option key={c._id} value={c._id} className="text-slate-800">{c.name}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-fintech-muted mb-2">Amount</label>
                                <div className="relative">
                                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-fintech-muted">$</span>
                                    <input
                                        type="number"
                                        required
                                        min="1"
                                        step="0.01"
                                        value={limitAmount}
                                        onChange={(e) => setLimitAmount(e.target.value)}
                                        className="w-full bg-white/5 border border-white/10 rounded-xl pl-8 pr-4 py-3 text-white focus:outline-none focus:border-fintech-primary focus:ring-1 focus:ring-fintech-primary"
                                        placeholder="0.00"
                                    />
                                </div>
                            </div>

                            <div className="md:col-span-2">
                                <label className="block text-sm font-bold text-fintech-muted mb-2">Period</label>
                                <select
                                    required
                                    value={period}
                                    onChange={(e) => setPeriod(e.target.value)}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-fintech-primary focus:ring-1 focus:ring-fintech-primary appearance-none"
                                >
                                    <option value="monthly" className="text-slate-800">Monthly</option>
                                    <option value="yearly" className="text-slate-800">Yearly</option>
                                    <option value="custom" className="text-slate-800">Custom Date Range</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-fintech-muted mb-2">Start Date</label>
                                <input
                                    type="date"
                                    required
                                    value={startDate}
                                    onChange={(e) => setStartDate(e.target.value)}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-fintech-primary focus:ring-1 focus:ring-fintech-primary"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-fintech-muted mb-2">End Date</label>
                                <input
                                    type="date"
                                    required
                                    value={endDate}
                                    onChange={(e) => setEndDate(e.target.value)}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-fintech-primary focus:ring-1 focus:ring-fintech-primary"
                                />
                            </div>

                            <div className="md:col-span-2">
                                <label className="block text-sm font-bold text-fintech-muted mb-2">
                                    Alert Percentage: <span className="text-fintech-accent">{alertPercentage}%</span>
                                </label>
                                <input
                                    type="range"
                                    min="50"
                                    max="100"
                                    value={alertPercentage}
                                    onChange={(e) => setAlertPercentage(e.target.value)}
                                    className="w-full accent-fintech-primary h-2 bg-white/10 rounded-lg appearance-none cursor-pointer"
                                />
                                <div className="flex justify-between text-xs text-fintech-muted mt-2">
                                    <span>50%</span>
                                    <span>75%</span>
                                    <span>100%</span>
                                </div>
                            </div>
                        </div>
                    </form>
                </div>

                <div className="p-6 border-t border-white/5 bg-white/[0.02]">
                    <button
                        type="submit"
                        form="budgetForm"
                        className="w-full flex items-center justify-center gap-2 py-3.5 bg-fintech-primary hover:bg-fintech-primary/90 text-white rounded-xl font-bold transition-all shadow-lg shadow-fintech-primary/25"
                    >
                        <Save size={18} />
                        {initialData ? 'Save Changes' : 'Create Budget'}
                    </button>
                </div>
            </div>
        </div>
    );
}
