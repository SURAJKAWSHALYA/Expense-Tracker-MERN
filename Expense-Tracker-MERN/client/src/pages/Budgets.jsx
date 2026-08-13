import React, { useState, useEffect } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import { getBudgets, createBudget, updateBudget, deleteBudget } from '../services/budgetService';
import BudgetModal from '../components/BudgetModal';
import { Plus, Edit2, Trash2, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';
import * as Icons from 'lucide-react';

export default function Budgets() {
    const [budgets, setBudgets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editBudget, setEditBudget] = useState(null);
    const [deleteConfirm, setDeleteConfirm] = useState(null);

    const fetchBudgets = async () => {
        setLoading(true);
        try {
            const data = await getBudgets();
            setBudgets(data);
        } catch (err) {
            console.error("Failed to load budgets:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBudgets();
    }, []);

    const handleSave = async (data) => {
        try {
            if (editBudget) {
                await updateBudget(editBudget._id, data);
            } else {
                await createBudget(data);
            }
            setIsModalOpen(false);
            fetchBudgets();
        } catch (err) {
            console.error("Error saving budget:", err);
            alert(err.response?.data?.message || 'Error saving budget');
        }
    };

    const handleDelete = async () => {
        if (!deleteConfirm) return;
        try {
            await deleteBudget(deleteConfirm._id);
            setDeleteConfirm(null);
            fetchBudgets();
        } catch (err) {
            console.error("Error deleting budget:", err);
        }
    };

    const totalBudget = budgets.reduce((sum, b) => sum + b.limitAmount, 0);
    const totalSpent = budgets.reduce((sum, b) => sum + b.spent, 0);
    const totalRemaining = totalBudget - totalSpent;
    const totalUsagePercent = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;

    return (
        <DashboardLayout>
            <div className="flex flex-col gap-6 pb-12">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
                    <div>
                        <h1 className="text-3xl font-black tracking-tight text-white">Budgets</h1>
                        <p className="text-fintech-muted mt-1">Manage your spending limits.</p>
                    </div>
                    <button 
                        onClick={() => { setEditBudget(null); setIsModalOpen(true); }}
                        className="w-full md:w-auto flex items-center justify-center gap-2 px-6 py-2.5 bg-fintech-primary hover:bg-fintech-primary/90 text-white rounded-xl font-bold transition-all shadow-lg shadow-fintech-primary/20"
                    >
                        <Plus size={18} /> Create Budget
                    </button>
                </div>

                {/* Overview Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="glass-card p-5 rounded-2xl flex flex-col justify-between">
                        <p className="text-xs text-fintech-muted font-bold uppercase tracking-wider mb-2">Total Budgeted</p>
                        <p className="text-2xl font-black text-white">${totalBudget.toLocaleString()}</p>
                    </div>
                    <div className="glass-card p-5 rounded-2xl flex flex-col justify-between">
                        <p className="text-xs text-fintech-muted font-bold uppercase tracking-wider mb-2">Total Spent</p>
                        <p className="text-2xl font-black text-white">${totalSpent.toLocaleString()}</p>
                    </div>
                    <div className="glass-card p-5 rounded-2xl flex flex-col justify-between">
                        <p className="text-xs text-fintech-muted font-bold uppercase tracking-wider mb-2">Remaining</p>
                        <p className={`text-2xl font-black ${totalRemaining < 0 ? 'text-red-400' : 'text-fintech-accent'}`}>${totalRemaining.toLocaleString()}</p>
                    </div>
                    <div className="glass-card p-5 rounded-2xl flex flex-col justify-between">
                        <p className="text-xs text-fintech-muted font-bold uppercase tracking-wider mb-2">Total Usage</p>
                        <div className="flex items-center gap-3">
                            <p className="text-2xl font-black text-white">{totalUsagePercent.toFixed(1)}%</p>
                            <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
                                <div 
                                    className={`h-full rounded-full ${totalUsagePercent >= 100 ? 'bg-red-500' : 'bg-fintech-primary'}`} 
                                    style={{ width: `${Math.min(totalUsagePercent, 100)}%` }}
                                ></div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Budgets List */}
                {loading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {[1,2,3,4].map(i => <div key={i} className="h-48 bg-white/5 rounded-2xl animate-pulse"></div>)}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {budgets.map(budget => {
                            const isExceeded = budget.status === 'Exceeded';
                            const isWarning = budget.status === 'Warning';
                            
                            let statusColor = 'bg-fintech-accent'; // Safe
                            let statusIcon = <CheckCircle size={16} className="text-fintech-accent" />;
                            let statusText = 'Safe';
                            
                            if (isExceeded) {
                                statusColor = 'bg-red-500';
                                statusIcon = <XCircle size={16} className="text-red-500" />;
                                statusText = 'Exceeded';
                            } else if (isWarning) {
                                statusColor = 'bg-yellow-500';
                                statusIcon = <AlertTriangle size={16} className="text-yellow-500" />;
                                statusText = 'Warning';
                            }

                            const IconComponent = budget.category?.icon ? (Icons[budget.category.icon] || Icons.ShoppingBag) : Icons.Folder;
                            const catColor = budget.category?.color || '#8b5cf6';

                            return (
                                <div key={budget._id} className="glass-card rounded-2xl p-6 relative overflow-hidden group">
                                    <div className={`absolute top-0 left-0 w-full h-1 ${statusColor}`}></div>
                                    
                                    <div className="flex justify-between items-start mb-6">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white" style={{ backgroundColor: catColor }}>
                                                <IconComponent size={20} />
                                            </div>
                                            <div>
                                                <h3 className="text-lg font-bold text-white leading-tight">{budget.name}</h3>
                                                <p className="text-xs text-fintech-muted">{budget.category?.name || 'Uncategorized'}</p>
                                            </div>
                                        </div>
                                        <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button onClick={() => { setEditBudget(budget); setIsModalOpen(true); }} className="p-1.5 bg-white/5 text-fintech-muted hover:text-white rounded-lg">
                                                <Edit2 size={14} />
                                            </button>
                                            <button onClick={() => setDeleteConfirm(budget)} className="p-1.5 bg-white/5 text-fintech-muted hover:text-red-400 rounded-lg">
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    </div>

                                    <div className="space-y-4">
                                        <div className="flex justify-between items-end">
                                            <div>
                                                <p className="text-xs text-fintech-muted font-bold uppercase mb-1">Spent</p>
                                                <p className="text-xl font-bold text-white">${budget.spent.toLocaleString()}</p>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-xs text-fintech-muted font-bold uppercase mb-1">Budget</p>
                                                <p className="text-sm font-bold text-fintech-muted">${budget.limitAmount.toLocaleString()}</p>
                                            </div>
                                        </div>

                                        <div>
                                            <div className="flex justify-between text-xs font-bold mb-2">
                                                <span className="text-slate-300">{budget.percentageUsed.toFixed(0)}% Used</span>
                                                <span className={isExceeded ? 'text-red-400' : 'text-fintech-accent'}>
                                                    {isExceeded ? `Over by $${Math.abs(budget.remaining).toLocaleString()}` : `$${budget.remaining.toLocaleString()} left`}
                                                </span>
                                            </div>
                                            <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                                                <div className={`h-full rounded-full ${statusColor}`} style={{ width: `${budget.percentageUsed}%` }}></div>
                                            </div>
                                        </div>

                                        <div className="flex justify-between items-center pt-4 border-t border-white/5">
                                            <div className="flex items-center gap-1.5">
                                                {statusIcon}
                                                <span className="text-xs font-bold text-slate-300">{statusText}</span>
                                            </div>
                                            <span className="text-xs text-fintech-muted font-medium">{new Date(budget.startDate).toLocaleDateString()} - {new Date(budget.endDate).toLocaleDateString()}</span>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
                
                {!loading && budgets.length === 0 && (
                    <div className="py-16 text-center text-fintech-muted bg-white/5 rounded-2xl border border-white/5 border-dashed">
                        <p>No budgets found. Create one to start tracking!</p>
                    </div>
                )}
            </div>

            <BudgetModal 
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                initialData={editBudget}
                onSave={handleSave}
            />

            {deleteConfirm && (
                <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
                    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setDeleteConfirm(null)}></div>
                    <div className="relative bg-fintech-card border border-white/10 rounded-2xl p-6 w-full max-w-sm shadow-2xl">
                        <h3 className="text-xl font-bold text-white mb-2">Delete Budget?</h3>
                        <p className="text-sm text-fintech-muted mb-4">Are you sure you want to delete <span className="font-bold text-white">{deleteConfirm.name}</span>?</p>
                        
                        <div className="flex gap-3">
                            <button onClick={() => setDeleteConfirm(null)} className="flex-1 py-2 rounded-xl font-bold text-white bg-white/5 hover:bg-white/10">Cancel</button>
                            <button onClick={handleDelete} className="flex-1 py-2 rounded-xl font-bold text-white bg-red-500/80 hover:bg-red-500">Delete</button>
                        </div>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
}
