import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import API from '../services/api';

export default function EditExpense() {
  const { id } = useParams(); 
  const navigate = useNavigate(); 
  const [fetchError, setFetchError] = useState('');
  const [serverError, setServerError] = useState('');

  const { register, handleSubmit, setValue, formState: { errors, isSubmitting } } = useForm();

  useEffect(() => {
    const fetchSingleExpense = async () => {
      try {
        const { data } = await API.get(`/expenses/${id}`);
        setValue('title', data.title);
        setValue('amount', data.amount);
        setValue('category', data.category);
        if (data.date) setValue('date', data.date.split('T')[0]); 
        setValue('paymentMethod', data.paymentMethod);
        setValue('description', data.description);
      } catch (error) {
        setFetchError('Could not load expense data');
      }
    };
    fetchSingleExpense();
  }, [id, setValue]);

  const onSubmit = async (data) => {
    try {
      setServerError('');
      await API.put(`/expenses/${id}`, data);
      navigate('/expenses'); 
    } catch (error) {
      setServerError(error.response?.data?.message || 'Something went wrong!');
    }
  };

  if (fetchError) return <p className="text-center text-red-500 mt-10">{fetchError}</p>;

  return (
    <div className="min-h-screen bg-[#F5F6FA] dark:bg-fintech-dark py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md mx-auto bg-white dark:bg-fintech-card p-6 rounded-2xl shadow-sm border border-[#E8E5F0] dark:border-white/10">
        <h2 className="text-2xl font-bold text-[#171326] dark:text-white mb-4">Edit Expense</h2>
        
        {serverError && <p className="text-[#DC2626] mb-3">{serverError}</p>}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-[#171326] dark:text-slate-300">Title</label>
            <input
              type="text"
              className={`mt-1 block w-full rounded-xl border bg-white dark:bg-white/5 text-[#171326] dark:text-white p-2.5 outline-none focus:ring-2 focus:ring-[#6D4AFF]/20 focus:border-[#6D4AFF] ${errors.title ? 'border-[#DC2626]' : 'border-[#E8E5F0] dark:border-white/10'}`}
              {...register('title', { required: 'Title is required' })}
            />
            {errors.title && <span className="text-[#DC2626] text-sm">{errors.title.message}</span>}
          </div>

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

          <div>
            <label className="block text-sm font-medium text-[#171326] dark:text-slate-300">Description (Optional)</label>
            <textarea
              className="mt-1 block w-full rounded-xl border border-[#E8E5F0] dark:border-white/10 bg-white dark:bg-white/5 text-[#171326] dark:text-white p-2.5 outline-none focus:ring-2 focus:ring-[#6D4AFF]/20 focus:border-[#6D4AFF]"
              rows="2"
              {...register('description')}
            ></textarea>
          </div>

          <div className="flex space-x-3">
            <button
              type="button"
              onClick={() => navigate('/expenses')}
              className="w-full bg-[#F5F6FA] border border-[#E8E5F0] text-[#171326] dark:border-transparent dark:bg-white/10 dark:text-white font-semibold py-2.5 rounded-xl hover:bg-[#F8F7FF] transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-[#6D4AFF] text-white font-semibold py-2.5 rounded-xl hover:bg-[#5B38EB] transition disabled:opacity-50"
            >
              {isSubmitting ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
