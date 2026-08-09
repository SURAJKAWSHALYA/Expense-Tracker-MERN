import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';

export default function SavingsGauge({ summary }) {
  const { totalIncome, totalSavings } = summary;
  
  // Calculate percentage
  let percentage = 0;
  if (totalIncome > 0) {
    percentage = Math.round((totalSavings / totalIncome) * 100);
  }

  // Data for the half-donut gauge
  const data = [
    { name: 'Saved', value: percentage },
    { name: 'Spent', value: 100 - percentage }
  ];

  // Dark mode vs Light mode colors can be passed or hardcoded
  // We'll use Indigo for saved, and a light slate for spent
  const COLORS = ['#6366f1', '#e2e8f0'];

  return (
    <div className="bg-white dark:bg-white/5 p-6 rounded-3xl shadow-sm border border-slate-100 dark:border-white/5 flex flex-col items-center relative overflow-hidden transition-all hover:shadow-md">
      <h3 className="text-sm font-medium text-slate-500 dark:text-slate-400 self-start w-full">Savings Rate</h3>
      
      <div className="h-40 w-full mt-4 relative">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="100%"
              startAngle={180}
              endAngle={0}
              innerRadius={60}
              outerRadius={80}
              paddingAngle={2}
              dataKey="value"
              stroke="none"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} className={index === 1 ? "dark:opacity-10" : ""} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        
        {/* Absolute positioned text in the middle of the half-donut */}
        <div className="absolute bottom-0 left-0 right-0 flex flex-col items-center pb-2 pointer-events-none">
          <span className="text-4xl font-bold text-slate-800 dark:text-white">{percentage}%</span>
        </div>
      </div>

      <div className="w-full text-center mt-4 border-t border-slate-100 dark:border-white/10 pt-4">
        <p className="text-xs text-slate-400">Percentage of income saved</p>
      </div>
    </div>
  );
}
