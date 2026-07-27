import API from './api';

export const getAnalyticsSummary = async () => {
    const response = await API.get('/analytics/summary');
    return response.data;
};

export const getCategoryBreakdown = async () => {
    const response = await API.get('/analytics/categories');
    return response.data;
};

export const getMonthlyData = async () => {
    const response = await API.get('/analytics/monthly');
    return response.data;
};
