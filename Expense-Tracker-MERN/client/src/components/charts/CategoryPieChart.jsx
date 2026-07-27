import React from 'react';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';

function CategoryPieChart({ data }) {
  // If no data, show empty state
  if (!data || data.length === 0) {
    return (
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 h-96 w-full flex items-center justify-center">
        <p className="text-slate-400">No expense data available for categories.</p>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 h-96 w-full">
      <h3 className="text-lg font-bold text-slate-700 mb-4">Expense by Category</h3>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="totalAmount"
            nameKey="name"
            cx="50%" // Center X
            cy="50%" // Center Y
            innerRadius={60} // Creates the donut hole
            outerRadius={90}
            paddingAngle={5} // Space between slices
            label // Show labels on the outside
          >
            {/* Map through data to assign colors to each slice */}
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color || '#cbd5e1'} />
            ))}
          </Pie>
          <Tooltip 
            formatter={(value) => [`Rs. ${value.toLocaleString()}`, 'Amount']}
            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
          />
          <Legend verticalAlign="bottom" height={36} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export default CategoryPieChart;
