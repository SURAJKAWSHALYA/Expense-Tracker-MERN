import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { formatCurrency } from '../../utils/currency';

export default function CategoryListWidget({ data }) {
  const { user } = useAuth();
  const currency = user?.currency || 'LKR';
  // Calculate total expense for percentage calculation
  const totalExpense = data.reduce((sum, item) => sum + item.totalAmount, 0);

  return (
    <div className="bg-white dark:bg-white/5 p-6 rounded-3xl shadow-sm border border-[#E8E5F0] dark:border-white/5 flex flex-col transition-all hover:shadow-md">
      <h3 className="text-sm font-medium text-[#6B667A] dark:text-slate-400 mb-1">Top Expenses</h3>
      <div className="mb-6">
        <p className="text-3xl font-bold text-[#171326] dark:text-white">
          {data.length} <span className="text-lg font-normal text-[#9691A3]">Categories</span>
        </p>
      </div>

      <div className="space-y-4 flex-1 overflow-y-auto pr-2 custom-scrollbar">
        {data.length === 0 ? (
          <p className="text-[#9691A3] text-sm text-center py-4">No categories used yet.</p>
        ) : (
          data.slice(0, 5).map((category, index) => {
            const percentage = totalExpense > 0 ? Math.round((category.totalAmount / totalExpense) * 100) : 0;
            return (
              <div key={category._id || index} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div 
                    className="w-2.5 h-2.5 rounded-full shadow-sm" 
                    style={{ backgroundColor: category.color || '#E8E5F0' }}
                  ></div>
                  <span className="text-sm font-medium text-[#171326] dark:text-slate-300">{category.name}</span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-xs text-[#9691A3]">{formatCurrency(category.totalAmount, currency)}</span>
                  <span className="text-sm font-bold text-[#171326] dark:text-white w-10 text-right">{percentage}%</span>
                </div>
              </div>
            );
          })
        )}
      </div>
      
      {data.length > 5 && (
        <button className="mt-4 py-2 w-full border border-[#E8E5F0] dark:border-white/10 rounded-xl text-xs font-medium text-[#6D4AFF] dark:text-slate-300 hover:bg-[#F8F7FF] dark:hover:bg-white/5 transition-colors">
          View All Details
        </button>
      )}
    </div>
  );
}
