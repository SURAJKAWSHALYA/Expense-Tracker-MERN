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
import { useAuth } from '../../context/AuthContext';
import { formatCurrency } from '../../utils/currency';

function MonthlyBarChart({ data }) {
  const { user } = useAuth();
  const currency = user?.currency || 'LKR';
  if (!data || data.length === 0) {
    return (
      <div className="bg-white dark:bg-white/5 p-6 rounded-3xl shadow-sm border border-[#E8E5F0] dark:border-white/5 h-80 w-full flex items-center justify-center">
        <p className="text-[#9691A3]">No monthly data available.</p>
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
              <span className="font-bold">{formatCurrency(entry.value, currency)}</span>
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-white dark:bg-white/5 p-6 rounded-3xl shadow-sm border border-[#E8E5F0] dark:border-white/5 h-full min-h-[320px] w-full flex flex-col transition-all hover:shadow-md">
      <div className="flex justify-between items-end mb-6">
        <div>
          <h3 className="text-sm font-medium text-[#6B667A] dark:text-slate-400 mb-1">Income vs Expense</h3>
          <p className="text-xl font-bold text-[#171326] dark:text-white">Monthly Overview</p>
        </div>
        <div className="flex gap-4 text-xs font-medium">
          <div className="flex items-center gap-1.5 text-[#6B667A] dark:text-slate-300">
            <span className="w-2.5 h-2.5 rounded-full bg-[#6D4AFF] dark:bg-yellow-400"></span> Income
          </div>
          <div className="flex items-center gap-1.5 text-[#6B667A] dark:text-slate-300">
            <span className="w-2.5 h-2.5 rounded-full bg-[#F43F5E] dark:bg-slate-600"></span> Expense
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
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E8E5F0" strokeOpacity={0.6} />
            <XAxis 
              dataKey="name" 
              tick={{ fill: '#6B667A', fontSize: 12 }} 
              axisLine={false} 
              tickLine={false} 
              dy={10}
            />
            <YAxis 
              tick={{ fill: '#6B667A', fontSize: 12 }} 
              axisLine={false} 
              tickLine={false} 
              tickFormatter={(value) => value >= 1000 ? `${(value / 1000).toFixed(0)}k` : value}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'transparent' }} />
            <Bar dataKey="income" name="Income" fill="currentColor" className="text-[#6D4AFF] dark:text-yellow-400" radius={[4, 4, 4, 4]} barSize={12} />
            <Bar dataKey="expense" name="Expense" fill="currentColor" className="text-[#F43F5E] dark:text-slate-600" radius={[4, 4, 4, 4]} barSize={12} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default MonthlyBarChart;
