import api from './api';
import { triggerNotificationRefresh } from './notificationService';

export const getBudgets = async () => {
  const response = await api.get('/budgets');
  return response.data.data; // Server returns { success: true, data: [...] }
};

export const createBudget = async (data) => {
  const response = await api.post('/budgets', data);
  triggerNotificationRefresh();
  return response.data.data;
};

export const updateBudget = async (id, data) => {
  const response = await api.put(`/budgets/${id}`, data);
  triggerNotificationRefresh();
  return response.data.data;
};

export const deleteBudget = async (id) => {
  const response = await api.delete(`/budgets/${id}`);
  return response.data;
};
