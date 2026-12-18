import React, { useState, useEffect } from 'react';
import { X, Save, Edit2, Trash2 } from 'lucide-react';
import * as Icons from 'lucide-react';

const presetColors = [
    '#ef4444', '#f97316', '#f59e0b', '#84cc16', '#22c55e', 
    '#14b8a6', '#06b6d4', '#3b82f6', '#6366f1', '#8b5cf6', 
    '#d946ef', '#f43f5e'
];

const presetIcons = [
    'ShoppingBag', 'Coffee', 'Car', 'Home', 'Zap', 
    'Heart', 'Smartphone', 'Plane', 'Briefcase', 'GraduationCap',
    'Gift', 'Music', 'Video', 'Wifi', 'ShoppingCart'
];

export default function CategoryModal({ isOpen, onClose, initialData, onSave }) {
    const [name, setName] = useState('');
    const [icon, setIcon] = useState('ShoppingBag');
    const [color, setColor] = useState('#8b5cf6');

    useEffect(() => {
        if (initialData) {
            setName(initialData.name || '');
            setIcon(initialData.icon || 'ShoppingBag');
            setColor(initialData.color || '#8b5cf6');
        } else {
            setName('');
            setIcon('ShoppingBag');
            setColor('#8b5cf6');
        }
    }, [initialData, isOpen]);

    if (!isOpen) return null;

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave({ name, icon, color });
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="fixed inset-0 bg-[#171326]/35 dark:bg-black/60 backdrop-blur-sm" onClick={onClose}></div>
            <div className="relative bg-white dark:bg-fintech-card border border-[#E8E5F0] dark:border-white/10 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
                <div className="flex justify-between items-center p-6 border-b border-[#E8E5F0] dark:border-white/5">
                    <h3 className="text-xl font-bold text-[#171326] dark:text-white">{initialData ? 'Edit Category' : 'New Category'}</h3>
                    <button onClick={onClose} className="text-[#9691A3] hover:text-[#171326] dark:text-fintech-muted dark:hover:text-white transition-colors">
                        <X size={20} />
                    </button>
                </div>

                <div className="p-6 overflow-y-auto custom-scrollbar flex-1">
                    <form id="categoryForm" onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label className="block text-sm font-bold text-[#6B667A] dark:text-fintech-muted mb-2">Category Name</label>
                            <input
                                type="text"
                                required
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="w-full bg-white dark:bg-white/5 border border-[#E8E5F0] dark:border-white/10 rounded-xl px-4 py-3 text-[#171326] dark:text-white focus:outline-none focus:border-[#6D4AFF] focus:ring-2 focus:ring-[#6D4AFF]/20 dark:focus:border-fintech-primary dark:focus:ring-1 dark:focus:ring-fintech-primary"
                                placeholder="e.g. Groceries"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-[#6B667A] dark:text-fintech-muted mb-2">Color</label>
                            <div className="flex flex-wrap gap-3">
                                {presetColors.map(c => (
                                    <button
                                        key={c}
                                        type="button"
                                        onClick={() => setColor(c)}
                                        className={`w-8 h-8 rounded-full transition-transform ${color === c ? 'scale-125 ring-2 ring-[#171326] dark:ring-white' : 'hover:scale-110'}`}
                                        style={{ backgroundColor: c }}
                                    />
                                ))}
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-[#6B667A] dark:text-fintech-muted mb-2">Icon</label>
                            <div className="grid grid-cols-5 gap-3">
                                {presetIcons.map(iconName => {
                                    const IconComponent = Icons[iconName] || Icons.HelpCircle;
                                    return (
                                        <button
                                            key={iconName}
                                            type="button"
                                            onClick={() => setIcon(iconName)}
                                            className={`p-3 rounded-xl flex items-center justify-center transition-all ${icon === iconName ? 'bg-[#6D4AFF] dark:bg-fintech-primary text-white shadow-sm' : 'bg-[#F8F7FF] border border-[#E8E5F0] text-[#6B667A] hover:bg-[#F0EBFF] hover:text-[#6D4AFF] dark:border-transparent dark:bg-white/5 dark:text-fintech-muted dark:hover:bg-white/10'}`}
                                        >
                                            <IconComponent size={20} />
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    </form>
                </div>

                <div className="p-6 border-t border-[#E8E5F0] dark:border-white/5 bg-[#F8F7FF] dark:bg-white/[0.02]">
                    <button
                        type="submit"
                        form="categoryForm"
                        className="w-full flex items-center justify-center gap-2 py-3.5 bg-[#6D4AFF] hover:bg-[#5B38EB] dark:bg-fintech-primary dark:hover:bg-fintech-primary/90 text-white rounded-xl font-bold transition-all shadow-lg shadow-[#6D4AFF]/20 dark:shadow-fintech-primary/25"
                    >
                        <Save size={18} />
                        {initialData ? 'Save Changes' : 'Create Category'}
                    </button>
                </div>
            </div>
        </div>
    );
}
