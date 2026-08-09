import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';

function MonthlyBarChart({ data }) {
  if (!data || data.length === 0) {
    return (
      <div className="bg-white dark:bg-white/5 p-6 rounded-3xl shadow-sm border border-slate-100 dark:border-white/5 h-80 w-full flex items-center justify-center">
        <p className="text-slate-400">No monthly data available.</p>
      </div>
    );
  }

  // Convert month numbers to names for better readability
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  
  const formattedData = data.map(item => ({
    ...item,
    name: monthNames[item.month - 1],
  }));

  // Custom Tooltip
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-900 dark:bg-slate-800 text-white p-3 rounded-xl shadow-xl text-sm border border-slate-700 dark:border-white/10">
          <p className="font-semibold mb-2">{label}</p>
          {payload.map((entry, index) => (
            <p key={index} style={{ color: entry.color }} className="flex justify-between gap-4">
              <span>{entry.name}:</span>
              <span className="font-bold">Rs. {entry.value.toLocaleString()}</span>
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-white dark:bg-white/5 p-6 rounded-3xl shadow-sm border border-slate-100 dark:border-white/5 h-full min-h-[320px] w-full flex flex-col transition-all hover:shadow-md">
      <div className="flex justify-between items-end mb-6">
        <div>
          <h3 className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">Income vs Expense</h3>
          <p className="text-xl font-bold text-slate-800 dark:text-white">Monthly Overview</p>
        </div>
        <div className="flex gap-4 text-xs font-medium">
          <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
            <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 dark:bg-yellow-400"></span> Income
          </div>
          <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
            <span className="w-2.5 h-2.5 rounded-full bg-slate-200 dark:bg-slate-600"></span> Expense
          </div>
        </div>
      </div>
      
      <div className="flex-1 w-full min-h-[200px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={formattedData}
            margin={{ top: 0, right: 0, left: -20, bottom: 0 }}
            barGap={4}
          >
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" strokeOpacity={0.3} />
            <XAxis 
              dataKey="name" 
              tick={{ fill: '#94a3b8', fontSize: 12 }} 
              axisLine={false} 
              tickLine={false} 
              dy={10}
            />
            <YAxis 
              tick={{ fill: '#94a3b8', fontSize: 12 }} 
              axisLine={false} 
              tickLine={false} 
              tickFormatter={(value) => value >= 1000 ? `${(value / 1000).toFixed(0)}k` : value}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'transparent' }} />
            <Bar dataKey="income" name="Income" fill="currentColor" className="text-indigo-500 dark:text-yellow-400" radius={[4, 4, 4, 4]} barSize={12} />
            <Bar dataKey="expense" name="Expense" fill="currentColor" className="text-slate-200 dark:text-slate-600" radius={[4, 4, 4, 4]} barSize={12} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default MonthlyBarChart;
