import api from './api';

export const getAnalytics = async (timeRange = '30d') => {
  const response = await api.get(`/analytics?timeRange=${timeRange}`);
  return response.data.data;
};
