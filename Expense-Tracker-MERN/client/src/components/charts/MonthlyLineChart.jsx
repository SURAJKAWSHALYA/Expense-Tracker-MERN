import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';

function MonthlyLineChart({ data }) {
  if (!data || data.length === 0) {
    return (
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 h-96 w-full flex items-center justify-center">
        <p className="text-slate-400">No trend data available.</p>
      </div>
    );
  }

  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  
  const formattedData = data.map(item => ({
    ...item,
    name: `${monthNames[item.month - 1]}`,
  }));

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 h-96 w-full">
      <h3 className="text-lg font-bold text-slate-700 mb-4">Expense Trend (Line)</h3>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={formattedData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
          <XAxis dataKey="name" tick={{ fill: '#64748b' }} />
          <YAxis tick={{ fill: '#64748b' }} tickFormatter={(val) => `Rs.${val}`} />
          <Tooltip 
            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
            formatter={(value) => [`Rs. ${value.toLocaleString()}`, 'Expense']}
          />
          <Legend />
          {/* Using monotone for a smooth curved line */}
          <Line type="monotone" dataKey="expense" stroke="#f43f5e" strokeWidth={3} activeDot={{ r: 8 }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export default MonthlyLineChart;
