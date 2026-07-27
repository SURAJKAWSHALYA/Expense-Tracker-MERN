import React from 'react';

function SummaryCard({ title, amount, icon, bgColor, textColor }) {
  return (
    <div className={`p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between ${bgColor}`}>
      <div>
        <h3 className="text-sm font-medium text-slate-500 mb-1">{title}</h3>
        <p className={`text-2xl font-bold ${textColor}`}>
          Rs. {amount.toLocaleString()}
        </p>
      </div>
      <div className={`p-3 rounded-full bg-white bg-opacity-50`}>
        {icon}
      </div>
    </div>
  );
}

export default SummaryCard;
