import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';

function MonthlyBarChart({ data }) {
  if (!data || data.length === 0) {
    return (
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 h-96 w-full flex items-center justify-center">
        <p className="text-slate-400">No monthly data available.</p>
      </div>
    );
  }

  // Convert month numbers to names for better readability
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  
  const formattedData = data.map(item => ({
    ...item,
    name: `${monthNames[item.month - 1]} ${item.year}`,
  }));

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 h-96 w-full">
      <h3 className="text-lg font-bold text-slate-700 mb-4">Income vs Expense (Monthly)</h3>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={formattedData}
          margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
        >
          {/* Grid lines for better readability */}
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
          {/* X Axis showing Month and Year */}
          <XAxis dataKey="name" tick={{ fill: '#64748b' }} axisLine={false} tickLine={false} />
          {/* Y Axis for the amounts */}
          <YAxis tick={{ fill: '#64748b' }} axisLine={false} tickLine={false} tickFormatter={(value) => `Rs.${value}`} />
          {/* Tooltip on hover */}
          <Tooltip 
            cursor={{ fill: '#f8fafc' }}
            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
            formatter={(value) => [`Rs. ${value.toLocaleString()}`]}
          />
          {/* Legend to show which color is Income/Expense */}
          <Legend wrapperStyle={{ paddingTop: '20px' }} />
          {/* The actual Bars */}
          <Bar dataKey="income" name="Income" fill="#10b981" radius={[4, 4, 0, 0]} barSize={30} />
          <Bar dataKey="expense" name="Expense" fill="#f43f5e" radius={[4, 4, 0, 0]} barSize={30} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export default MonthlyBarChart;
