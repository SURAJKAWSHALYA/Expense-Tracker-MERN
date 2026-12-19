import React, { useState, useEffect } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import { getCategories, createCategory, updateCategory, deleteCategory } from '../services/categoryService';
import CategoryModal from '../components/CategoryModal';
import * as Icons from 'lucide-react';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { formatCurrency } from '../utils/currency';

export default function Categories() {
    const { user } = useAuth();
    const currency = user?.currency || 'LKR';
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editCat, setEditCat] = useState(null);
    const [deleteConfirm, setDeleteConfirm] = useState(null);
    const [errorMsg, setErrorMsg] = useState('');

    const fetchCategories = async () => {
        setLoading(true);
        try {
            const data = await getCategories();
            setCategories(data);
        } catch (err) {
            console.error("Failed to load categories:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCategories();
    }, []);

    const handleSave = async (data) => {
        try {
            if (editCat) {
                await updateCategory(editCat._id, data);
            } else {
                await createCategory(data);
            }
            setIsModalOpen(false);
            setErrorMsg('');
            fetchCategories();
        } catch (err) {
            console.error("Error saving category:", err);
            setErrorMsg(err.response?.data?.message || 'Error saving category');
        }
    };

    const handleDelete = async () => {
        if (!deleteConfirm) return;
        try {
            await deleteCategory(deleteConfirm._id);
            setDeleteConfirm(null);
            setErrorMsg('');
            fetchCategories();
        } catch (err) {
            console.error("Error deleting category:", err);
            setErrorMsg(err.response?.data?.message || 'Error deleting category');
        }
    };

    return (
        <DashboardLayout>
            <div className="flex flex-col gap-6 pb-12">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
                    <div>
                        <h1 className="text-3xl font-black tracking-tight text-[#171326] dark:text-white">Categories</h1>
                        <p className="text-[#6B667A] dark:text-fintech-muted mt-1">Manage your transaction categories</p>
                    </div>
                    <button 
                        onClick={() => { setEditCat(null); setIsModalOpen(true); }}
                        className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-2.5 bg-[#6D4AFF] hover:bg-[#5B38EB] dark:bg-fintech-primary dark:hover:bg-fintech-primary/90 text-white rounded-xl font-bold transition-all shadow-lg shadow-[#6D4AFF]/20 dark:shadow-fintech-primary/20"
                    >
                        <Plus size={18} /> New Category
                    </button>
                </div>

                {loading ? (
                    <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
                        {[1,2,3,4].map(i => <div key={i} className="h-32 bg-[#E8E5F0]/70 dark:bg-white/5 rounded-2xl animate-pulse"></div>)}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                        {categories.map(cat => {
                            const IconComponent = Icons[cat.icon] || Icons.ShoppingBag;
                            return (
                                <div key={cat._id} className="glass-card rounded-2xl p-5 flex flex-col justify-between group hover:bg-[#F8F7FF] dark:hover:bg-white/[0.04] transition-colors relative overflow-hidden">
                                    <div className="absolute top-0 left-0 w-1 h-full" style={{ backgroundColor: cat.color }}></div>
                                    <div className="flex justify-between items-start mb-4">
                                        <div 
                                            className="w-12 h-12 rounded-xl flex items-center justify-center text-white shadow-lg"
                                            style={{ backgroundColor: cat.color }}
                                        >
                                            <IconComponent size={24} />
                                        </div>
                                        <div className="flex gap-2 opacity-80 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity">
                                            <button 
                                                onClick={() => { setEditCat(cat); setIsModalOpen(true); }}
                                                className="p-1.5 bg-[#F5F6FA] text-[#6B667A] hover:text-[#6D4AFF] dark:bg-white/5 dark:text-fintech-muted dark:hover:text-white rounded-lg transition-colors"
                                            >
                                                <Edit2 size={14} />
                                            </button>
                                            <button 
                                                onClick={() => setDeleteConfirm(cat)}
                                                className="p-1.5 bg-[#F5F6FA] text-[#6B667A] hover:text-[#DC2626] dark:bg-white/5 dark:text-fintech-muted dark:hover:text-red-400 rounded-lg transition-colors"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-bold text-[#171326] dark:text-white mb-1">{cat.name}</h3>
                                        <div className="flex justify-between items-end mt-4">
                                            <div>
                                                <p className="text-xs text-[#6B667A] dark:text-fintech-muted font-bold uppercase tracking-wider mb-0.5">Total Spent</p>
                                                <p className="text-xl font-bold text-[#171326] dark:text-slate-200">{formatCurrency(cat.totalSpent || 0, currency)}</p>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-xs text-[#6B667A] dark:text-fintech-muted font-bold uppercase tracking-wider mb-0.5">Tx</p>
                                                <p className="text-sm font-bold text-[#6B667A] dark:text-fintech-muted">{cat.transactionCount || 0}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                        {categories.length === 0 && (
                            <div className="col-span-full py-12 text-center text-[#6B667A] dark:text-fintech-muted bg-white dark:bg-white/5 rounded-2xl border border-[#E8E5F0] dark:border-white/5 border-dashed">
                                <p>No categories found. Create your first category!</p>
                            </div>
                        )}
                    </div>
                )}
            </div>

            <CategoryModal 
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                initialData={editCat}
                onSave={handleSave}
            />

            {deleteConfirm && (
                <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
                    <div className="fixed inset-0 bg-[#171326]/35 dark:bg-black/60 backdrop-blur-sm" onClick={() => setDeleteConfirm(null)}></div>
                    <div className="relative bg-white dark:bg-fintech-card border border-[#E8E5F0] dark:border-white/10 rounded-2xl p-6 w-full max-w-sm shadow-2xl">
                        <h3 className="text-xl font-bold text-[#171326] dark:text-white mb-2">Delete Category?</h3>
                        <p className="text-sm text-[#6B667A] dark:text-fintech-muted mb-4">Are you sure you want to delete <span className="font-bold text-[#171326] dark:text-white">{deleteConfirm.name}</span>?</p>
                        
                        {errorMsg && (
                            <div className="p-3 mb-4 rounded-xl bg-red-50 border border-red-200 text-[#DC2626] dark:bg-red-500/20 dark:border-red-500/50 dark:text-red-200 text-sm">
                                {errorMsg}
                            </div>
                        )}

                        <div className="flex gap-3">
                            <button onClick={() => {setDeleteConfirm(null); setErrorMsg('');}} className="flex-1 py-2 rounded-xl font-bold text-[#171326] bg-[#F5F6FA] hover:bg-[#F8F7FF] border border-[#E8E5F0] dark:border-transparent dark:text-white dark:bg-white/5 dark:hover:bg-white/10">Cancel</button>
                            <button onClick={handleDelete} className="flex-1 py-2 rounded-xl font-bold text-white bg-[#DC2626] hover:bg-red-700">Delete</button>
                        </div>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
}
