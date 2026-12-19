import api from './api';

function buildQuery(timeRangeOrParams = '30d') {
  if (typeof timeRangeOrParams === 'string') {
    return `timeRange=${encodeURIComponent(timeRangeOrParams)}`;
  }
  const query = new URLSearchParams();
  Object.entries(timeRangeOrParams || {}).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') {
      query.append(k, v);
    }
  });
  return query.toString();
}

export const getAnalytics = async (timeRangeOrParams = '30d') => {
  const response = await api.get(`/analytics?${buildQuery(timeRangeOrParams)}`);
  return response.data.data;
};

export const getProAnalyticsReport = async (timeRangeOrParams = '30d') => {
  const response = await api.get(`/analytics/pro-report?${buildQuery(timeRangeOrParams)}`);
  return response.data.data;
};
