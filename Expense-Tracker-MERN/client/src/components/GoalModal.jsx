import React, { useState, useEffect } from 'react';
import { X, Save } from 'lucide-react';
import * as Icons from 'lucide-react';

const presetIcons = [
    'Target', 'Home', 'Car', 'Plane', 'Laptop', 'Smartphone', 
    'GraduationCap', 'Heart', 'Baby', 'Briefcase', 'Coffee', 'Gift'
];

export default function GoalModal({ isOpen, onClose, initialData, onSave }) {
    const [name, setName] = useState('');
    const [targetAmount, setTargetAmount] = useState('');
    const [currentAmount, setCurrentAmount] = useState('');
    const [deadline, setDeadline] = useState('');
    const [description, setDescription] = useState('');
    const [icon, setIcon] = useState('Target');

    useEffect(() => {
        if (initialData) {
            setName(initialData.name || '');
            setTargetAmount(initialData.targetAmount || '');
            setCurrentAmount(initialData.currentAmount || 0);
            setDeadline(initialData.deadline ? new Date(initialData.deadline).toISOString().split('T')[0] : '');
            setDescription(initialData.description || '');
            setIcon(initialData.icon || 'Target');
        } else {
            setName('');
            setTargetAmount('');
            setCurrentAmount(0);
            const d = new Date();
            d.setFullYear(d.getFullYear() + 1);
            setDeadline(d.toISOString().split('T')[0]);
            setDescription('');
            setIcon('Target');
        }
    }, [initialData, isOpen]);

    if (!isOpen) return null;

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave({ 
            name, 
            targetAmount: Number(targetAmount), 
            currentAmount: Number(currentAmount), 
            deadline, 
            description,
            icon 
        });
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose}></div>
            <div className="relative bg-fintech-card border border-white/10 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
                <div className="flex justify-between items-center p-6 border-b border-white/5">
                    <h3 className="text-xl font-bold text-white">{initialData ? 'Edit Goal' : 'New Savings Goal'}</h3>
                    <button onClick={onClose} className="text-fintech-muted hover:text-white transition-colors">
                        <X size={20} />
                    </button>
                </div>

                <div className="p-6 overflow-y-auto custom-scrollbar flex-1">
                    <form id="goalForm" onSubmit={handleSubmit} className="space-y-5">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div className="md:col-span-2">
                                <label className="block text-sm font-bold text-fintech-muted mb-2">Goal Name</label>
                                <input
                                    type="text"
                                    required
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-fintech-primary focus:ring-1 focus:ring-fintech-primary"
                                    placeholder="e.g. New Laptop"
                                />
                            </div>

                            <div className="md:col-span-2">
                                <label className="block text-sm font-bold text-fintech-muted mb-2">Description</label>
                                <input
                                    type="text"
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-fintech-primary focus:ring-1 focus:ring-fintech-primary"
                                    placeholder="Short description..."
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-fintech-muted mb-2">Target Amount</label>
                                <div className="relative">
                                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-fintech-muted">$</span>
                                    <input
                                        type="number"
                                        required
                                        min="1"
                                        step="0.01"
                                        value={targetAmount}
                                        onChange={(e) => setTargetAmount(e.target.value)}
                                        className="w-full bg-white/5 border border-white/10 rounded-xl pl-8 pr-4 py-3 text-white focus:outline-none focus:border-fintech-primary focus:ring-1 focus:ring-fintech-primary"
                                        placeholder="0.00"
                                    />
                                </div>
                            </div>

                            {!initialData && (
                                <div>
                                    <label className="block text-sm font-bold text-fintech-muted mb-2">Initial Saved (Optional)</label>
                                    <div className="relative">
                                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-fintech-muted">$</span>
                                        <input
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            value={currentAmount}
                                            onChange={(e) => setCurrentAmount(e.target.value)}
                                            className="w-full bg-white/5 border border-white/10 rounded-xl pl-8 pr-4 py-3 text-white focus:outline-none focus:border-fintech-primary focus:ring-1 focus:ring-fintech-primary"
                                            placeholder="0.00"
                                        />
                                    </div>
                                </div>
                            )}
                            
                            {initialData && (
                                <div>
                                    <label className="block text-sm font-bold text-fintech-muted mb-2">Target Date</label>
                                    <input
                                        type="date"
                                        required
                                        value={deadline}
                                        onChange={(e) => setDeadline(e.target.value)}
                                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-fintech-primary focus:ring-1 focus:ring-fintech-primary"
                                    />
                                </div>
                            )}

                            {!initialData && (
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-bold text-fintech-muted mb-2">Target Date</label>
                                    <input
                                        type="date"
                                        required
                                        value={deadline}
                                        onChange={(e) => setDeadline(e.target.value)}
                                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-fintech-primary focus:ring-1 focus:ring-fintech-primary"
                                    />
                                </div>
                            )}

                            <div className="md:col-span-2">
                                <label className="block text-sm font-bold text-fintech-muted mb-2">Icon</label>
                                <div className="grid grid-cols-6 gap-3">
                                    {presetIcons.map(iconName => {
                                        const IconComponent = Icons[iconName] || Icons.HelpCircle;
                                        return (
                                            <button
                                                key={iconName}
                                                type="button"
                                                onClick={() => setIcon(iconName)}
                                                className={`p-3 rounded-xl flex items-center justify-center transition-all ${icon === iconName ? 'bg-fintech-primary text-white' : 'bg-white/5 text-fintech-muted hover:bg-white/10'}`}
                                            >
                                                <IconComponent size={20} />
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    </form>
                </div>

                <div className="p-6 border-t border-white/5 bg-white/[0.02]">
                    <button
                        type="submit"
                        form="goalForm"
                        className="w-full flex items-center justify-center gap-2 py-3.5 bg-fintech-primary hover:bg-fintech-primary/90 text-white rounded-xl font-bold transition-all shadow-lg shadow-fintech-primary/25"
                    >
                        <Save size={18} />
                        {initialData ? 'Save Changes' : 'Create Goal'}
                    </button>
                </div>
            </div>
        </div>
    );
}
