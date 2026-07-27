import { useState } from 'react';
import AddExpense from '../components/AddExpense';
import ExpenseList from '../components/ExpenseList';
import Navbar from '../components/Navbar';

function Expenses() {
  const [refresh, setRefresh] = useState(0);

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-6">
        <h1 className="text-3xl font-bold text-slate-900">Expenses Dashboard</h1>
        
        {/* We will add the Expense List below this later */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-1">
            <AddExpense onExpenseAdded={() => setRefresh((prev) => prev + 1)} />
          </div>
          <div className="md:col-span-2">
            <ExpenseList refreshTrigger={refresh} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default Expenses;
