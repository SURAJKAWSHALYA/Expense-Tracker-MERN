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
    <div className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md mx-auto bg-white p-6 rounded-lg shadow-md border border-slate-200">
        <h2 className="text-2xl font-bold text-slate-800 mb-4">Edit Expense</h2>
        
        {serverError && <p className="text-red-500 mb-3">{serverError}</p>}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700">Title</label>
            <input
              type="text"
              className={`mt-1 block w-full rounded-md border p-2 ${errors.title ? 'border-red-500' : 'border-slate-300'}`}
              {...register('title', { required: 'Title is required' })}
            />
            {errors.title && <span className="text-red-500 text-sm">{errors.title.message}</span>}
          </div>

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

          <div>
            <label className="block text-sm font-medium text-slate-700">Description (Optional)</label>
            <textarea
              className="mt-1 block w-full rounded-md border border-slate-300 p-2"
              rows="2"
              {...register('description')}
            ></textarea>
          </div>

          <div className="flex space-x-3">
            <button
              type="button"
              onClick={() => navigate('/expenses')}
              className="w-full bg-slate-200 text-slate-800 font-semibold py-2 rounded-md hover:bg-slate-300 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-blue-600 text-white font-semibold py-2 rounded-md hover:bg-blue-700 transition disabled:opacity-50"
            >
              {isSubmitting ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
