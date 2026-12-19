import API from './api';

export function triggerNotificationRefresh() {
  window.dispatchEvent(new Event('coinkeeper:notifications-updated'));
}

export const getNotifications = async (params = {}) => {
  const query = new URLSearchParams();
  if (params.category && params.category !== 'all') query.append('category', params.category);
  if (params.status && params.status !== 'all') query.append('status', params.status);
  if (params.limit) query.append('limit', params.limit);
  if (params.page) query.append('page', params.page);

  const qs = query.toString();
  const response = await API.get(`/notifications${qs ? `?${qs}` : ''}`);
  return response.data;
};

export const getUnreadCount = async () => {
  const response = await API.get('/notifications/unread-count');
  return response.data.unreadCount || 0;
};

export const markNotificationAsRead = async (id) => {
  const response = await API.patch(`/notifications/${id}/read`);
  triggerNotificationRefresh();
  return response.data;
};

export const markAllNotificationsAsRead = async () => {
  const response = await API.patch('/notifications/read-all');
  triggerNotificationRefresh();
  return response.data;
};

export const deleteNotification = async (id) => {
  const response = await API.delete(`/notifications/${id}`);
  triggerNotificationRefresh();
  return response.data;
};

export const clearAllNotifications = async () => {
  const response = await API.delete('/notifications/clear-all');
  triggerNotificationRefresh();
  return response.data;
};
