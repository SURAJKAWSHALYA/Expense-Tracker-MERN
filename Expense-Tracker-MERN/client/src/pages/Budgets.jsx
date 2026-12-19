import React, { useState, useEffect } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import { getBudgets, createBudget, updateBudget, deleteBudget } from '../services/budgetService';
import BudgetModal from '../components/BudgetModal';
import UpgradePrompt from '../components/ui/UpgradePrompt';
import MotionIllustration from '../components/ui/MotionIllustration';
import { Plus, Edit2, Trash2, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';
import * as Icons from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { formatCurrency } from '../utils/currency';

export default function Budgets() {
    const { user } = useAuth();
    const currency = user?.currency || 'LKR';
    const [budgets, setBudgets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editBudget, setEditBudget] = useState(null);
    const [deleteConfirm, setDeleteConfirm] = useState(null);
    const [feedback, setFeedback] = useState(null);
    const [upgradePromptData, setUpgradePromptData] = useState(null);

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
                setFeedback({ type: 'success', text: 'Budget updated successfully.' });
            } else {
                await createBudget(data);
                setFeedback({ type: 'success', text: 'Budget created successfully.' });
            }
            setIsModalOpen(false);
            fetchBudgets();
        } catch (err) {
            console.error("Error saving budget:", err);
            if (err.response?.status === 403 && err.response?.data?.code === 'UPGRADE_REQUIRED') {
                setIsModalOpen(false);
                setUpgradePromptData(err.response.data);
            } else {
                setFeedback({ type: 'error', text: err.response?.data?.message || 'Error saving budget' });
            }
        }
    };

    const handleDelete = async () => {
        if (!deleteConfirm) return;
        try {
            await deleteBudget(deleteConfirm._id);
            setDeleteConfirm(null);
            setFeedback({ type: 'success', text: 'Budget deleted.' });
            fetchBudgets();
        } catch (err) {
            console.error("Error deleting budget:", err);
            setFeedback({ type: 'error', text: err.response?.data?.message || 'Error deleting budget' });
        }
    };

    const totalBudget = budgets.reduce((sum, b) => sum + b.limitAmount, 0);
    const totalSpent = budgets.reduce((sum, b) => sum + b.spent, 0);
    const totalRemaining = totalBudget - totalSpent;
    const totalUsagePercent = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;

    return (
        <DashboardLayout>
            <div className="flex flex-col gap-6 pb-12">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div className="flex items-center gap-4">
                        <MotionIllustration
                            src="/assets/illustrations/budget-calculator.png"
                            alt="Budget planning calculator"
                            preset="analytics"
                            glow="violet"
                            lazy={false}
                            className="hidden sm:inline-flex h-16 w-28 md:h-20 md:w-32 shrink-0"
                        />
                        <div>
                            <h1 className="text-3xl font-black tracking-tight text-[#171326] dark:text-white">Budgets</h1>
                            <p className="text-[#6B667A] dark:text-fintech-muted mt-1">Manage your spending limits.</p>
                        </div>
                    </div>
                    <button 
                        onClick={() => { setEditBudget(null); setIsModalOpen(true); }}
                        className="w-full md:w-auto flex items-center justify-center gap-2 px-6 py-2.5 bg-[#6D4AFF] hover:bg-[#5B38EB] dark:bg-fintech-primary dark:hover:bg-fintech-primary/90 text-white rounded-xl font-bold transition-all shadow-lg shadow-[#6D4AFF]/20 dark:shadow-fintech-primary/20"
                    >
                        <Plus size={18} /> Create Budget
                    </button>
                </div>

                {feedback && (
                    <div className={`px-4 py-3 rounded-2xl text-sm font-semibold border ${feedback.type === 'success' ? 'bg-[#F0FDF4] text-[#16A34A] border-[#16A34A]/20 dark:bg-emerald-500/15 dark:text-emerald-300' : 'bg-[#FEF2F2] text-[#DC2626] border-[#DC2626]/20 dark:bg-red-500/15 dark:text-red-300'}`}>
                        {feedback.text}
                    </div>
                )}

                {upgradePromptData && (
                    <UpgradePrompt
                        title="Budget Limit Reached"
                        message={upgradePromptData.message}
                        requiredPlan={upgradePromptData.requiredPlan || 'Pro'}
                        upgradeUrl={upgradePromptData.upgradeUrl || '/billing'}
                        onDismiss={() => setUpgradePromptData(null)}
                    />
                )}

                {/* Overview Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="glass-card p-5 rounded-2xl flex flex-col justify-between">
                        <p className="text-xs text-[#6B667A] dark:text-fintech-muted font-bold uppercase tracking-wider mb-2">Total Budgeted</p>
                        <p className="text-2xl font-black text-[#171326] dark:text-white">{formatCurrency(totalBudget, currency)}</p>
                    </div>
                    <div className="glass-card p-5 rounded-2xl flex flex-col justify-between">
                        <p className="text-xs text-[#6B667A] dark:text-fintech-muted font-bold uppercase tracking-wider mb-2">Total Spent</p>
                        <p className="text-2xl font-black text-[#171326] dark:text-white">{formatCurrency(totalSpent, currency)}</p>
                    </div>
                    <div className="glass-card p-5 rounded-2xl flex flex-col justify-between">
                        <p className="text-xs text-[#6B667A] dark:text-fintech-muted font-bold uppercase tracking-wider mb-2">Remaining</p>
                        <p className={`text-2xl font-black ${totalRemaining < 0 ? 'text-[#DC2626] dark:text-red-400' : 'text-[#16A34A] dark:text-fintech-accent'}`}>{formatCurrency(totalRemaining, currency)}</p>
                    </div>
                    <div className="glass-card p-5 rounded-2xl flex flex-col justify-between">
                        <p className="text-xs text-[#6B667A] dark:text-fintech-muted font-bold uppercase tracking-wider mb-2">Total Usage</p>
                        <div className="flex items-center gap-3">
                            <p className="text-2xl font-black text-[#171326] dark:text-white">{totalUsagePercent.toFixed(1)}%</p>
                            <div className="flex-1 h-2 bg-[#F0EBFF] dark:bg-white/10 rounded-full overflow-hidden">
                                <div 
                                    className={`h-full rounded-full ${totalUsagePercent >= 100 ? 'bg-[#DC2626]' : 'bg-[#6D4AFF] dark:bg-fintech-primary'}`} 
                                    style={{ width: `${Math.min(totalUsagePercent, 100)}%` }}
                                ></div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Budgets List */}
                {loading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {[1,2,3,4].map(i => <div key={i} className="h-48 bg-[#E8E5F0]/70 dark:bg-white/5 rounded-2xl animate-pulse"></div>)}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {budgets.map(budget => {
                            const isExceeded = budget.status === 'Exceeded';
                            const isReached = budget.status === 'Limit Reached';
                            const isWarning = budget.status === 'Warning';
                            
                            let statusColor = 'bg-[#84CC16] dark:bg-fintech-accent'; // Normal Usage
                            let statusIcon = <CheckCircle size={16} className="text-[#16A34A] dark:text-fintech-accent" />;
                            let statusText = 'Normal Usage';
                            
                            if (isExceeded) {
                                statusColor = 'bg-[#DC2626]';
                                statusIcon = <XCircle size={16} className="text-[#DC2626]" />;
                                statusText = 'Budget Exceeded';
                            } else if (isReached) {
                                statusColor = 'bg-[#F97316] dark:bg-orange-400';
                                statusIcon = <AlertTriangle size={16} className="text-[#EA580C] dark:text-orange-400" />;
                                statusText = 'Limit Reached (100%)';
                            } else if (isWarning) {
                                statusColor = 'bg-[#FACC15] dark:bg-yellow-500';
                                statusIcon = <AlertTriangle size={16} className="text-[#D97706] dark:text-yellow-500" />;
                                statusText = 'Approaching Limit';
                            }

                            const IconComponent = budget.category?.icon ? (Icons[budget.category.icon] || Icons.ShoppingBag) : Icons.Folder;
                            const catColor = budget.category?.color || '#6D4AFF';

                            return (
                                <div key={budget._id} className="glass-card rounded-2xl p-6 relative overflow-hidden group">
                                    <div className={`absolute top-0 left-0 w-full h-1 ${statusColor}`}></div>
                                    
                                    <div className="flex justify-between items-start mb-6">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white" style={{ backgroundColor: catColor }}>
                                                <IconComponent size={20} />
                                            </div>
                                            <div>
                                                <h3 className="text-lg font-bold text-[#171326] dark:text-white leading-tight">{budget.name}</h3>
                                                <p className="text-xs text-[#6B667A] dark:text-fintech-muted">{budget.category?.name || 'Uncategorized'}</p>
                                            </div>
                                        </div>
                                        <div className="flex gap-2 opacity-80 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity">
                                            <button onClick={() => { setEditBudget(budget); setIsModalOpen(true); }} className="p-1.5 bg-[#F5F6FA] text-[#6B667A] hover:text-[#6D4AFF] dark:bg-white/5 dark:text-fintech-muted dark:hover:text-white rounded-lg">
                                                <Edit2 size={14} />
                                            </button>
                                            <button onClick={() => setDeleteConfirm(budget)} className="p-1.5 bg-[#F5F6FA] text-[#6B667A] hover:text-[#DC2626] dark:bg-white/5 dark:text-fintech-muted dark:hover:text-red-400 rounded-lg">
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    </div>

                                    <div className="space-y-4">
                                        <div className="flex justify-between items-end">
                                            <div>
                                                <p className="text-xs text-[#6B667A] dark:text-fintech-muted font-bold uppercase mb-1">Spent</p>
                                                <p className="text-xl font-bold text-[#171326] dark:text-white">{formatCurrency(budget.spent, currency)}</p>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-xs text-[#6B667A] dark:text-fintech-muted font-bold uppercase mb-1">Budget</p>
                                                <p className="text-sm font-bold text-[#6B667A] dark:text-fintech-muted">{formatCurrency(budget.limitAmount, currency)}</p>
                                            </div>
                                        </div>

                                        <div>
                                            <div className="flex justify-between text-xs font-bold mb-2">
                                                <span className="text-[#171326] dark:text-slate-300">{(budget.actualPercentage ?? budget.percentageUsed).toFixed(0)}% Used</span>
                                                <span className={isExceeded ? 'text-[#DC2626] dark:text-red-400' : isReached ? 'text-[#EA580C] dark:text-orange-400' : 'text-[#16A34A] dark:text-fintech-accent'}>
                                                    {isExceeded ? `Over by ${formatCurrency(Math.abs(budget.remaining), currency)}` : `${formatCurrency(budget.remaining, currency)} left`}
                                                </span>
                                            </div>
                                            <div className="h-2 bg-[#F0EBFF] dark:bg-white/10 rounded-full overflow-hidden">
                                                <div className={`h-full rounded-full ${statusColor}`} style={{ width: `${Math.min(budget.percentageUsed, 100)}%` }}></div>
                                            </div>
                                        </div>

                                        <div className="flex justify-between items-center pt-4 border-t border-[#E8E5F0] dark:border-white/5">
                                            <div className="flex items-center gap-1.5">
                                                {statusIcon}
                                                <span className="text-xs font-bold text-[#171326] dark:text-slate-300">{statusText}</span>
                                            </div>
                                            <span className="text-xs text-[#6B667A] dark:text-fintech-muted font-medium">{new Date(budget.startDate).toLocaleDateString()} - {new Date(budget.endDate).toLocaleDateString()}</span>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
                
                {!loading && budgets.length === 0 && (
                    <div className="py-12 px-6 text-center text-[#6B667A] dark:text-fintech-muted bg-white dark:bg-white/5 rounded-2xl border border-[#E8E5F0] dark:border-white/5 border-dashed flex flex-col items-center">
                        <MotionIllustration
                            src="/assets/illustrations/budget-calculator.png"
                            alt="Create your first budget"
                            preset="empty"
                            glow="violet"
                            className="h-28 w-44 mb-3"
                        />
                        <p className="font-semibold text-[#171326] dark:text-white">No budgets found. Create one to start tracking!</p>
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
                    <div className="fixed inset-0 bg-[#171326]/35 dark:bg-black/60 backdrop-blur-sm" onClick={() => setDeleteConfirm(null)}></div>
                    <div className="relative bg-white dark:bg-fintech-card border border-[#E8E5F0] dark:border-white/10 rounded-2xl p-6 w-full max-w-sm shadow-2xl">
                        <h3 className="text-xl font-bold text-[#171326] dark:text-white mb-2">Delete Budget?</h3>
                        <p className="text-sm text-[#6B667A] dark:text-fintech-muted mb-4">Are you sure you want to delete <span className="font-bold text-[#171326] dark:text-white">{deleteConfirm.name}</span>?</p>
                        
                        <div className="flex gap-3">
                            <button onClick={() => setDeleteConfirm(null)} className="flex-1 py-2 rounded-xl font-bold text-[#171326] bg-[#F5F6FA] hover:bg-[#F8F7FF] border border-[#E8E5F0] dark:border-transparent dark:text-white dark:bg-white/5 dark:hover:bg-white/10">Cancel</button>
                            <button onClick={handleDelete} className="flex-1 py-2 rounded-xl font-bold text-white bg-[#DC2626] hover:bg-red-700">Delete</button>
                        </div>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
}
