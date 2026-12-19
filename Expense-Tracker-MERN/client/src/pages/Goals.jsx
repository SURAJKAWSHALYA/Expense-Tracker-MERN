import React, { useState, useEffect } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import { getGoals, createGoal, updateGoal, deleteGoal, addMoneyToGoal } from '../services/goalService';
import GoalModal from '../components/GoalModal';
import AddMoneyModal from '../components/AddMoneyModal';
import UpgradePrompt from '../components/ui/UpgradePrompt';
import MotionIllustration from '../components/ui/MotionIllustration';
import { Plus, Edit2, Trash2, TrendingUp, CheckCircle } from 'lucide-react';
import * as Icons from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { formatCurrency } from '../utils/currency';

export default function Goals() {
    const { user } = useAuth();
    const currency = user?.currency || 'LKR';
    const [goals, setGoals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);
    const [isAddMoneyOpen, setIsAddMoneyOpen] = useState(false);
    const [editGoal, setEditGoal] = useState(null);
    const [selectedGoal, setSelectedGoal] = useState(null);
    const [deleteConfirm, setDeleteConfirm] = useState(null);
    const [feedback, setFeedback] = useState(null);
    const [upgradePromptData, setUpgradePromptData] = useState(null);

    const fetchGoals = async () => {
        setLoading(true);
        try {
            const data = await getGoals();
            setGoals(data);
        } catch (err) {
            console.error("Failed to load goals:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchGoals();
    }, []);

    const handleSaveGoal = async (data) => {
        try {
            if (editGoal) {
                await updateGoal(editGoal._id, data);
                setFeedback({ type: 'success', text: 'Savings goal updated successfully.' });
            } else {
                await createGoal(data);
                setFeedback({ type: 'success', text: 'Savings goal created successfully.' });
            }
            setIsGoalModalOpen(false);
            fetchGoals();
        } catch (err) {
            console.error("Error saving goal:", err);
            if (err.response?.status === 403 && err.response?.data?.code === 'UPGRADE_REQUIRED') {
                setIsGoalModalOpen(false);
                setUpgradePromptData(err.response.data);
            } else {
                setFeedback({ type: 'error', text: err.response?.data?.message || 'Error saving goal' });
            }
        }
    };

    const handleAddMoney = async (id, amount) => {
        try {
            await addMoneyToGoal(id, amount);
            setIsAddMoneyOpen(false);
            setFeedback({ type: 'success', text: `Added ${formatCurrency(amount, currency)} to your savings goal.` });
            fetchGoals();
        } catch (err) {
            console.error("Error adding money:", err);
            setFeedback({ type: 'error', text: err.response?.data?.message || 'Error adding money' });
        }
    };

    const handleDelete = async () => {
        if (!deleteConfirm) return;
        try {
            await deleteGoal(deleteConfirm._id);
            setDeleteConfirm(null);
            setFeedback({ type: 'success', text: 'Savings goal deleted.' });
            fetchGoals();
        } catch (err) {
            console.error("Error deleting goal:", err);
            setFeedback({ type: 'error', text: err.response?.data?.message || 'Error deleting goal' });
        }
    };

    const totalSaved = goals.reduce((s, g) => s + (Number(g.currentAmount) || 0), 0);
    const totalTarget = goals.reduce((s, g) => s + (Number(g.targetAmount) || 0), 0);
    const completedCount = goals.filter((g) => g.targetAmount > 0 && g.currentAmount >= g.targetAmount).length;

    return (
        <DashboardLayout>
            <div className="flex flex-col gap-6 pb-12">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div className="flex items-center gap-4">
                        <MotionIllustration
                            src="/assets/illustrations/savings-piggybank.png"
                            alt="Savings piggybank 3D illustration"
                            preset="savings"
                            glow="violet"
                            lazy={false}
                            className="hidden sm:inline-flex h-20 w-20 md:h-24 md:w-24 shrink-0"
                        />
                        <div>
                            <h1 className="text-3xl font-black tracking-tight text-[#171326] dark:text-white">Savings Goals</h1>
                            <p className="text-[#6B667A] dark:text-fintech-muted mt-1">Track your progress towards financial targets.</p>
                        </div>
                    </div>
                    <button 
                        onClick={() => { setEditGoal(null); setIsGoalModalOpen(true); }}
                        className="w-full md:w-auto flex items-center justify-center gap-2 px-6 py-2.5 bg-[#6D4AFF] hover:bg-[#5B38EB] text-white dark:bg-fintech-accent dark:hover:bg-fintech-accent/90 dark:text-fintech-dark rounded-xl font-bold transition-all shadow-lg shadow-[#6D4AFF]/20 dark:shadow-fintech-accent/20"
                    >
                        <Plus size={18} /> Create Goal
                    </button>
                </div>

                {feedback && (
                    <div className={`px-4 py-3 rounded-2xl text-sm font-semibold border ${feedback.type === 'success' ? 'bg-[#F0FDF4] text-[#16A34A] border-[#16A34A]/20 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/25' : 'bg-[#FEF2F2] text-[#DC2626] border-[#DC2626]/20 dark:bg-red-500/15 dark:text-red-300 dark:border-red-500/25'}`}>
                        {feedback.text}
                    </div>
                )}

                {upgradePromptData && (
                    <UpgradePrompt
                        title="Savings Goal Limit Reached"
                        message={upgradePromptData.message}
                        requiredPlan={upgradePromptData.requiredPlan || 'Pro'}
                        upgradeUrl={upgradePromptData.upgradeUrl || '/billing'}
                        onDismiss={() => setUpgradePromptData(null)}
                    />
                )}

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="glass-card p-4 rounded-2xl">
                        <p className="text-xs text-[#6B667A] dark:text-fintech-muted font-bold uppercase tracking-wider mb-1">Total Goals</p>
                        <p className="text-2xl font-black text-[#171326] dark:text-white">{goals.length}</p>
                    </div>
                    <div className="glass-card p-4 rounded-2xl flex items-center justify-between gap-2">
                        <div className="min-w-0">
                            <p className="text-xs text-[#6B667A] dark:text-fintech-muted font-bold uppercase tracking-wider mb-1">Total Saved</p>
                            <p className="text-2xl font-black text-[#16A34A] dark:text-fintech-accent truncate">{formatCurrency(totalSaved, currency)}</p>
                        </div>
                        <MotionIllustration
                            src="/assets/illustrations/savings-growth.png"
                            alt="Savings growth"
                            preset="savings"
                            glow="emerald"
                            showGlow={false}
                            className="hidden xl:inline-flex h-14 w-20 shrink-0"
                        />
                    </div>
                    <div className="glass-card p-4 rounded-2xl">
                        <p className="text-xs text-[#6B667A] dark:text-fintech-muted font-bold uppercase tracking-wider mb-1">Target Total</p>
                        <p className="text-2xl font-black text-[#171326] dark:text-white">{formatCurrency(totalTarget, currency)}</p>
                    </div>
                    <div className="glass-card p-4 rounded-2xl flex items-center justify-between gap-2">
                        <div>
                            <p className="text-xs text-[#6B667A] dark:text-fintech-muted font-bold uppercase tracking-wider mb-1">Completed</p>
                            <p className="text-2xl font-black text-[#6D4AFF] dark:text-fintech-accent">{completedCount}</p>
                        </div>
                        <MotionIllustration
                            src="/assets/illustrations/savings-jar.png"
                            alt="Savings jar"
                            preset="coin"
                            glow="amber"
                            showGlow={false}
                            className="hidden xl:inline-flex h-14 w-20 shrink-0"
                        />
                    </div>
                </div>

                {loading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {[1,2,3,4].map(i => <div key={i} className="h-56 bg-[#E8E5F0]/70 dark:bg-white/5 rounded-2xl animate-pulse"></div>)}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                        {goals.map(goal => {
                            const progress = Math.min((goal.currentAmount / goal.targetAmount) * 100, 100);
                            const isCompleted = progress >= 100;
                            const IconComponent = Icons[goal.icon] || Icons.Target;

                            const deadline = new Date(goal.deadline);
                            const now = new Date();
                            const daysLeft = Math.ceil((deadline - now) / (1000 * 60 * 60 * 24));
                            const remaining = goal.targetAmount - goal.currentAmount;

                            return (
                                <div key={goal._id} className="glass-card rounded-2xl p-6 relative overflow-hidden group">
                                    <div className="flex justify-between items-start mb-6">
                                        <div className="flex items-center gap-4">
                                            <div className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-lg ${isCompleted ? 'bg-[#ECFCCB] text-[#16A34A] dark:bg-fintech-accent dark:text-fintech-dark' : 'bg-[#F0EBFF] text-[#6D4AFF] dark:bg-white/10 dark:text-fintech-accent'}`}>
                                                <IconComponent size={24} />
                                            </div>
                                            <div>
                                                <h3 className="text-lg font-bold text-[#171326] dark:text-white leading-tight">{goal.name}</h3>
                                                {goal.description && <p className="text-xs text-[#6B667A] dark:text-fintech-muted">{goal.description}</p>}
                                            </div>
                                        </div>
                                        <div className="flex gap-2 opacity-80 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity">
                                            <button onClick={() => { setEditGoal(goal); setIsGoalModalOpen(true); }} className="p-1.5 bg-[#F5F6FA] text-[#6B667A] hover:text-[#6D4AFF] dark:bg-white/5 dark:text-fintech-muted dark:hover:text-white rounded-lg">
                                                <Edit2 size={14} />
                                            </button>
                                            <button onClick={() => setDeleteConfirm(goal)} className="p-1.5 bg-[#F5F6FA] text-[#6B667A] hover:text-[#DC2626] dark:bg-white/5 dark:text-fintech-muted dark:hover:text-red-400 rounded-lg">
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    </div>

                                    <div className="space-y-4">
                                        <div className="flex justify-between items-end">
                                            <div>
                                                <p className="text-xs text-[#6B667A] dark:text-fintech-muted font-bold uppercase mb-1">Saved</p>
                                                <p className="text-2xl font-black text-[#171326] dark:text-white">{formatCurrency(goal.currentAmount, currency)}</p>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-xs text-[#6B667A] dark:text-fintech-muted font-bold uppercase mb-1">Target</p>
                                                <p className="text-sm font-bold text-[#6B667A] dark:text-slate-300">{formatCurrency(goal.targetAmount, currency)}</p>
                                            </div>
                                        </div>

                                        <div>
                                            <div className="flex justify-between text-xs font-bold mb-2">
                                                <span className={isCompleted ? 'text-[#16A34A] dark:text-fintech-accent' : 'text-[#6D4AFF] dark:text-fintech-accent'}>{progress.toFixed(1)}%</span>
                                                <span className="text-[#6B667A] dark:text-fintech-muted">{formatCurrency(remaining > 0 ? remaining : 0, currency)} left</span>
                                            </div>
                                            <div className="h-3 bg-[#F0EBFF] dark:bg-white/10 rounded-full overflow-hidden">
                                                <div 
                                                    className={`h-full rounded-full transition-all duration-1000 ${isCompleted ? 'bg-[#84CC16] dark:bg-fintech-accent' : 'bg-[#6D4AFF] dark:bg-fintech-primary'}`} 
                                                    style={{ width: `${progress}%` }}
                                                ></div>
                                            </div>
                                        </div>

                                        <div className="flex justify-between items-center pt-4 border-t border-[#E8E5F0] dark:border-white/5">
                                            <div className="flex items-center gap-1.5 text-xs text-[#6B667A] dark:text-fintech-muted">
                                                {isCompleted ? (
                                                    <><CheckCircle size={14} className="text-[#16A34A] dark:text-fintech-accent" /> Goal Reached!</>
                                                ) : (
                                                    <>{daysLeft > 0 ? `${daysLeft} days left` : 'Past due'}</>
                                                )}
                                            </div>
                                            {!isCompleted && (
                                                <button 
                                                    onClick={() => { setSelectedGoal(goal); setIsAddMoneyOpen(true); }}
                                                    className="px-3 py-1.5 bg-[#F0EBFF] hover:bg-[#E5DCFF] text-[#6D4AFF] dark:bg-white/5 dark:hover:bg-white/10 dark:text-fintech-accent text-xs font-bold rounded-lg transition-colors flex items-center gap-1"
                                                >
                                                    <TrendingUp size={14} /> Add Money
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
                
                {!loading && goals.length === 0 && (
                    <div className="py-12 px-6 text-center text-[#6B667A] dark:text-fintech-muted bg-white dark:bg-white/5 rounded-2xl border border-[#E8E5F0] dark:border-white/5 border-dashed flex flex-col items-center">
                        <MotionIllustration
                            src="/assets/illustrations/savings-jar.png"
                            alt="Start saving with goals"
                            preset="savings"
                            glow="amber"
                            className="h-28 w-44 mb-3"
                        />
                        <p className="font-semibold text-[#171326] dark:text-white">No savings goals yet. Create one to start saving!</p>
                    </div>
                )}
            </div>

            <GoalModal 
                isOpen={isGoalModalOpen}
                onClose={() => setIsGoalModalOpen(false)}
                initialData={editGoal}
                onSave={handleSaveGoal}
            />

            <AddMoneyModal
                isOpen={isAddMoneyOpen}
                onClose={() => setIsAddMoneyOpen(false)}
                goal={selectedGoal}
                onSave={handleAddMoney}
            />

            {deleteConfirm && (
                <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
                    <div className="fixed inset-0 bg-[#171326]/35 dark:bg-black/60 backdrop-blur-sm" onClick={() => setDeleteConfirm(null)}></div>
                    <div className="relative bg-white dark:bg-fintech-card border border-[#E8E5F0] dark:border-white/10 rounded-2xl p-6 w-full max-w-sm shadow-2xl">
                        <h3 className="text-xl font-bold text-[#171326] dark:text-white mb-2">Delete Goal?</h3>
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
