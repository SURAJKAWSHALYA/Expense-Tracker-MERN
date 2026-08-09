import React from 'react';

function SummaryCard({ title, amount, icon, bgColor, textColor }) {
  return (
    <div className={`p-6 rounded-3xl shadow-sm border border-slate-100 dark:border-white/5 flex flex-col relative overflow-hidden transition-all duration-300 hover:shadow-md ${bgColor}`}>
      <div className="flex items-center justify-between w-full mb-4 z-10">
        <h3 className="text-sm font-medium text-slate-500 dark:text-slate-400">{title}</h3>
        <div className={`p-2 rounded-xl bg-slate-50 dark:bg-white/5`}>
          {icon}
        </div>
      </div>
      
      <div className="z-10">
        <p className={`text-3xl font-bold ${textColor}`}>
          Rs. {amount.toLocaleString()}
        </p>
      </div>

      {/* Subtle background decoration */}
      <div className="absolute -bottom-4 -right-4 opacity-5 dark:opacity-10 transform scale-150 pointer-events-none">
        {icon}
      </div>
    </div>
  );
}

export default SummaryCard;
