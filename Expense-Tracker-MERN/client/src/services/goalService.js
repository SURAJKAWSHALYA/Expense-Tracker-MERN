import api from './api';
import { triggerNotificationRefresh } from './notificationService';

export const getGoals = async () => {
  const response = await api.get('/goals');
  return response.data.data;
};

export const createGoal = async (data) => {
  const response = await api.post('/goals', data);
  triggerNotificationRefresh();
  return response.data.data;
};

export const updateGoal = async (id, data) => {
  const response = await api.put(`/goals/${id}`, data);
  triggerNotificationRefresh();
  return response.data.data;
};

export const deleteGoal = async (id) => {
  const response = await api.delete(`/goals/${id}`);
  return response.data;
};

export const addMoneyToGoal = async (id, amount) => {
  const response = await api.put(`/goals/${id}/add-money`, { amount });
  triggerNotificationRefresh();
  return response.data.data;
};
