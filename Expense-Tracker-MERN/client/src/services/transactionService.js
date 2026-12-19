import API from './api';
import { triggerNotificationRefresh } from './notificationService';

export const getTransactions = async (filters = {}) => {
  const queryParams = new URLSearchParams();
  
  if (filters.page) queryParams.append('page', filters.page);
  if (filters.limit) queryParams.append('limit', filters.limit);
  if (filters.type && filters.type !== 'All') queryParams.append('type', filters.type);
  if (filters.category && filters.category !== 'All') queryParams.append('category', filters.category);
  if (filters.paymentMethod && filters.paymentMethod !== 'All') queryParams.append('paymentMethod', filters.paymentMethod);
  if (filters.search) queryParams.append('search', filters.search);
  if (filters.sortBy) queryParams.append('sortBy', filters.sortBy);
  if (filters.sortOrder) queryParams.append('sortOrder', filters.sortOrder);
  
  if (filters.dateRange && filters.dateRange !== 'All') {
    const today = new Date();
    let startDate = new Date();
    
    switch (filters.dateRange) {
      case 'Today':
        startDate.setHours(0, 0, 0, 0);
        break;
      case 'This Week':
        const day = startDate.getDay();
        const diff = startDate.getDate() - day + (day === 0 ? -6 : 1); // adjust when day is sunday
        startDate.setDate(diff);
        startDate.setHours(0, 0, 0, 0);
        break;
      case 'This Month':
        startDate.setDate(1);
        startDate.setHours(0, 0, 0, 0);
        break;
      case 'This Year':
        startDate.setMonth(0, 1);
        startDate.setHours(0, 0, 0, 0);
        break;
      default:
        startDate = null;
    }
    
    if (startDate) {
      queryParams.append('startDate', startDate.toISOString());
      queryParams.append('endDate', today.toISOString());
    }
  }

  const response = await API.get(`/transactions?${queryParams.toString()}`);
  return response.data;
};

export const createTransaction = async (transactionData) => {
  const response = await API.post('/transactions', transactionData);
  triggerNotificationRefresh();
  return response.data;
};

export const updateTransaction = async (id, transactionData) => {
  const response = await API.put(`/transactions/${id}`, transactionData);
  triggerNotificationRefresh();
  return response.data;
};

export const deleteTransaction = async (id) => {
  const response = await API.delete(`/transactions/${id}`);
  triggerNotificationRefresh();
  return response.data;
};
