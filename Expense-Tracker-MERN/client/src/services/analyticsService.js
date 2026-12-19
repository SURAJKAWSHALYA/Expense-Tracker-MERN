import api from './api';

export const getAnalytics = async (timeRangeOrParams = '30d') => {
  if (typeof timeRangeOrParams === 'string') {
    const response = await api.get(`/analytics?timeRange=${timeRangeOrParams}`);
    return response.data.data;
  }

  const query = new URLSearchParams();
  Object.entries(timeRangeOrParams || {}).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') {
      query.append(k, v);
    }
  });
  const response = await api.get(`/analytics?${query.toString()}`);
  return response.data.data;
};
