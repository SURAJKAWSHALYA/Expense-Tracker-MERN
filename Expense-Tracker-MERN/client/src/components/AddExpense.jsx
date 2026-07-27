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
    <div className="bg-white p-6 rounded-lg shadow-md border border-slate-200">
      <h2 className="text-2xl font-semibold mb-4 text-slate-800">Add New Expense</h2>
      
      {serverError && <p className="text-red-500 mb-3">{serverError}</p>}
      {successMsg && <p className="text-green-500 mb-3">{successMsg}</p>}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        
        {/* TITLE */}
        <div>
          <label className="block text-sm font-medium text-slate-700">Title</label>
          <input
            type="text"
            className={`mt-1 block w-full rounded-md border p-2 ${errors.title ? 'border-red-500' : 'border-slate-300'}`}
            {...register('title', { required: 'Title is required' })}
          />
          {errors.title && <span className="text-red-500 text-sm">{errors.title.message}</span>}
        </div>

        {/* AMOUNT */}
        <div>
          <label className="block text-sm font-medium text-slate-700">Amount (LKR)</label>
          <input
            type="number"
            className={`mt-1 block w-full rounded-md border p-2 ${errors.amount ? 'border-red-500' : 'border-slate-300'}`}
            {...register('amount', { 
              required: 'Amount is required',
              min: { value: 1, message: 'Amount must be greater than 0' }
            })}
          />
          {errors.amount && <span className="text-red-500 text-sm">{errors.amount.message}</span>}
        </div>

        {/* CATEGORY */}
        <div>
          <label className="block text-sm font-medium text-slate-700">Category</label>
          <select
            className={`mt-1 block w-full rounded-md border p-2 ${errors.category ? 'border-red-500' : 'border-slate-300'}`}
            {...register('category', { required: 'Please select a category' })}
          >
            <option value="">Select a Category</option>
            <option value="Food">Food</option>
            <option value="Transport">Transport</option>
            <option value="Utilities">Utilities</option>
            <option value="Entertainment">Entertainment</option>
            <option value="Other">Other</option>
          </select>
          {errors.category && <span className="text-red-500 text-sm">{errors.category.message}</span>}
        </div>

        {/* DATE & PAYMENT METHOD */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700">Date</label>
            <input
              type="date"
              className="mt-1 block w-full rounded-md border border-slate-300 p-2"
              {...register('date')}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Payment Method</label>
            <select
              className="mt-1 block w-full rounded-md border border-slate-300 p-2"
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
          <label className="block text-sm font-medium text-slate-700">Description (Optional)</label>
          <textarea
            className="mt-1 block w-full rounded-md border border-slate-300 p-2"
            rows="2"
            {...register('description')}
          ></textarea>
        </div>

        {/* SUBMIT BUTTON */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-blue-600 text-white font-semibold py-2 rounded-md hover:bg-blue-700 transition disabled:opacity-50"
        >
          {isSubmitting ? 'Adding...' : 'Add Expense'}
        </button>
      </form>
    </div>
  );
}
