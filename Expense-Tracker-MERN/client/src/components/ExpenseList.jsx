import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../services/api';

export default function ExpenseList({ refreshTrigger }) {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // States for Delete Modal
  const [showModal, setShowModal] = useState(false);
  const [expenseToDelete, setExpenseToDelete] = useState(null);

  useEffect(() => {
    fetchExpenses();
  }, [refreshTrigger]); // Refetch if refreshTrigger changes

  const fetchExpenses = async () => {
    try {
      const { data } = await API.get('/expenses');
      setExpenses(data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching expenses:', error);
      setLoading(false);
    }
  };

  const confirmDelete = (id) => {
    setExpenseToDelete(id);
    setShowModal(true);
  };

  const handleDelete = async () => {
    try {
      await API.delete(`/expenses/${expenseToDelete}`);
      
      // OPTIMISTIC UI UPDATE
      setExpenses(expenses.filter((exp) => exp._id !== expenseToDelete));
      
      setShowModal(false);
      setExpenseToDelete(null);
    } catch (error) {
      console.error('Error deleting expense:', error);
    }
  };

  if (loading) return <p className="text-center text-[#6B667A]">Loading expenses...</p>;

  return (
    <div className="bg-white dark:bg-fintech-card rounded-2xl shadow-sm border border-[#E8E5F0] dark:border-white/10 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-[#E8E5F0] dark:divide-white/5">
          <thead className="bg-[#F8F7FF] dark:bg-white/5">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-[#6B667A] dark:text-fintech-muted uppercase tracking-wider">Date</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-[#6B667A] dark:text-fintech-muted uppercase tracking-wider">Title</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-[#6B667A] dark:text-fintech-muted uppercase tracking-wider">Category</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-[#6B667A] dark:text-fintech-muted uppercase tracking-wider">Amount</th>
              <th className="px-6 py-3 text-center text-xs font-medium text-[#6B667A] dark:text-fintech-muted uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-transparent divide-y divide-[#E8E5F0] dark:divide-white/5">
            {expenses.length === 0 ? (
              <tr>
                <td colSpan="5" className="px-6 py-4 text-center text-[#6B667A] dark:text-fintech-muted">No expenses found. Add some!</td>
              </tr>
            ) : (
              expenses.map((expense) => (
                <tr key={expense._id} className="hover:bg-[#F8F7FF] dark:hover:bg-white/5 transition">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-[#6B667A] dark:text-slate-300">
                    {new Date(expense.date).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-[#171326] dark:text-white">{expense.title}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-[#6B667A] dark:text-slate-400">{expense.category}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-[#171326] dark:text-white text-right font-semibold">
                    Rs. {expense.amount.toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-center space-x-3">
                    <Link to={`/edit-expense/${expense._id}`} className="text-[#6D4AFF] hover:text-[#8B5CF6]">Edit</Link>
                    <button onClick={() => confirmDelete(expense._id)} className="text-[#DC2626] hover:text-red-700">Delete</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Delete Confirmation Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-[#171326]/35 dark:bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-fintech-card border border-[#E8E5F0] dark:border-white/10 rounded-2xl p-6 max-w-sm w-full shadow-2xl">
            <h3 className="text-lg font-bold text-[#171326] dark:text-white mb-2">Delete Expense?</h3>
            <p className="text-[#6B667A] dark:text-fintech-muted mb-6">Are you sure you want to delete this expense? This cannot be undone.</p>
            <div className="flex justify-end space-x-3">
              <button onClick={() => setShowModal(false)} className="px-4 py-2 bg-[#F5F6FA] border border-[#E8E5F0] text-[#171326] rounded-xl hover:bg-[#F8F7FF]">Cancel</button>
              <button onClick={handleDelete} className="px-4 py-2 bg-[#DC2626] text-white rounded-xl hover:bg-red-700">Yes, Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
