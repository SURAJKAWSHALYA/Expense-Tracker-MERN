import { useForm } from 'react-hook-form';
import { useState } from 'react';
import API from '../services/api';

export default function AddExpense({ onExpenseAdded }) {
  const [serverError, setServerError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm();

  const onSubmit = async (data) => {
    try {
      setServerError('');
      setSuccessMsg('');
      
      const response = await API.post('/expenses', data);
      
      if (response.status === 201) {
        setSuccessMsg('Expense added successfully!');
        reset();
        if (onExpenseAdded) onExpenseAdded();
      }
    } catch (error) {
      setServerError(error.response?.data?.message || 'Something went wrong!');
    }
  };

  return (
    <div className="bg-white dark:bg-fintech-card p-6 rounded-2xl shadow-sm border border-[#E8E5F0] dark:border-white/10">
      <h2 className="text-2xl font-semibold mb-4 text-[#171326] dark:text-white">Add New Expense</h2>
      
      {serverError && <p className="text-[#DC2626] mb-3">{serverError}</p>}
      {successMsg && <p className="text-[#16A34A] mb-3">{successMsg}</p>}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        
        {/* TITLE */}
        <div>
          <label className="block text-sm font-medium text-[#171326] dark:text-slate-300">Title</label>
          <input
            type="text"
            className={`mt-1 block w-full rounded-xl border bg-white dark:bg-white/5 text-[#171326] dark:text-white p-2.5 outline-none focus:ring-2 focus:ring-[#6D4AFF]/20 focus:border-[#6D4AFF] ${errors.title ? 'border-[#DC2626]' : 'border-[#E8E5F0] dark:border-white/10'}`}
            {...register('title', { required: 'Title is required' })}
          />
          {errors.title && <span className="text-[#DC2626] text-sm">{errors.title.message}</span>}
        </div>

        {/* AMOUNT */}
        <div>
          <label className="block text-sm font-medium text-[#171326] dark:text-slate-300">Amount (LKR)</label>
          <input
            type="number"
            className={`mt-1 block w-full rounded-xl border bg-white dark:bg-white/5 text-[#171326] dark:text-white p-2.5 outline-none focus:ring-2 focus:ring-[#6D4AFF]/20 focus:border-[#6D4AFF] ${errors.amount ? 'border-[#DC2626]' : 'border-[#E8E5F0] dark:border-white/10'}`}
            {...register('amount', { 
              required: 'Amount is required',
              min: { value: 1, message: 'Amount must be greater than 0' }
            })}
          />
          {errors.amount && <span className="text-[#DC2626] text-sm">{errors.amount.message}</span>}
        </div>

        {/* CATEGORY */}
        <div>
          <label className="block text-sm font-medium text-[#171326] dark:text-slate-300">Category</label>
          <select
            className={`mt-1 block w-full rounded-xl border bg-white dark:bg-white/5 text-[#171326] dark:text-white p-2.5 outline-none focus:ring-2 focus:ring-[#6D4AFF]/20 focus:border-[#6D4AFF] ${errors.category ? 'border-[#DC2626]' : 'border-[#E8E5F0] dark:border-white/10'}`}
            {...register('category', { required: 'Please select a category' })}
          >
            <option value="">Select a Category</option>
            <option value="Food">Food</option>
            <option value="Transport">Transport</option>
            <option value="Utilities">Utilities</option>
            <option value="Entertainment">Entertainment</option>
            <option value="Other">Other</option>
          </select>
          {errors.category && <span className="text-[#DC2626] text-sm">{errors.category.message}</span>}
        </div>

        {/* DATE & PAYMENT METHOD */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-[#171326] dark:text-slate-300">Date</label>
            <input
              type="date"
              className="mt-1 block w-full rounded-xl border border-[#E8E5F0] dark:border-white/10 bg-white dark:bg-white/5 text-[#171326] dark:text-white p-2.5 outline-none focus:ring-2 focus:ring-[#6D4AFF]/20 focus:border-[#6D4AFF]"
              {...register('date')}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#171326] dark:text-slate-300">Payment Method</label>
            <select
              className="mt-1 block w-full rounded-xl border border-[#E8E5F0] dark:border-white/10 bg-white dark:bg-white/5 text-[#171326] dark:text-white p-2.5 outline-none focus:ring-2 focus:ring-[#6D4AFF]/20 focus:border-[#6D4AFF]"
              {...register('paymentMethod')}
            >
              <option value="Cash">Cash</option>
              <option value="Card">Card</option>
              <option value="Bank Transfer">Bank Transfer</option>
            </select>
          </div>
        </div>

        {/* DESCRIPTION */}
        <div>
          <label className="block text-sm font-medium text-[#171326] dark:text-slate-300">Description (Optional)</label>
          <textarea
            className="mt-1 block w-full rounded-xl border border-[#E8E5F0] dark:border-white/10 bg-white dark:bg-white/5 text-[#171326] dark:text-white p-2.5 outline-none focus:ring-2 focus:ring-[#6D4AFF]/20 focus:border-[#6D4AFF]"
            rows="2"
            {...register('description')}
          ></textarea>
        </div>

        {/* SUBMIT BUTTON */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-[#6D4AFF] text-white font-semibold py-2.5 rounded-xl hover:bg-[#5B38EB] transition disabled:opacity-50"
        >
          {isSubmitting ? 'Adding...' : 'Add Expense'}
        </button>
      </form>
    </div>
  );
}
