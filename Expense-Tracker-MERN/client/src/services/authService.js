import API from './api';
import { triggerNotificationRefresh } from './notificationService';

// Register User
const register = async (userData) => {
  const response = await API.post('/auth/register', userData);
  return response.data;
};

// Login User
const login = async (userData) => {
  const response = await API.post('/auth/login', userData);
  if (response.data.token) {
    localStorage.setItem('token', response.data.token);
  }
  return response.data;
};

// Activate Development Demo Account (1-click demo login + auto-seed)
const demoLogin = async (options = {}) => {
  const response = await API.post('/auth/demo-login', options);
  if (response.data.token) {
    localStorage.setItem('token', response.data.token);
  }
  return response.data;
};

// Google Login
const googleLogin = async (tokenData) => {
  const response = await API.post('/auth/google', tokenData);
  if (response.data.token) {
    localStorage.setItem('token', response.data.token);
  }
  return response.data;
};

// Apple Login
const appleLogin = async (identityToken, user) => {
  const response = await API.post('/auth/apple', { identityToken, user });
  if (response.data.token) {
    localStorage.setItem('token', response.data.token);
  }
  return response.data;
};

// Logout User
const logout = () => {
  localStorage.removeItem('token');
};

// Verify Email
const verifyEmail = async (data) => {
  const response = await API.post('/auth/verify', data);
  if (response.data.token) {
    localStorage.setItem('token', response.data.token);
  }
  return response.data;
};

// Resend Verification Code
const resendVerificationCode = async (data) => {
  const response = await API.post('/auth/resend-code', data);
  return response.data;
};

// Request password reset link
const forgotPassword = async (email) => {
  const response = await API.post('/auth/forgot-password', { email });
  return response.data;
};

// Complete password reset using single-use token
const resetPassword = async ({ token, password, confirmPassword }) => {
  const response = await API.post('/auth/reset-password', { token, password, confirmPassword });
  return response.data;
};

// Get authenticated user profile
const getProfile = async () => {
  const response = await API.get('/auth/profile');
  return response.data;
};

// Update authenticated user profile
const updateProfile = async (profileData) => {
  const response = await API.put('/auth/profile', profileData);
  triggerNotificationRefresh();
  return response.data;
};

// Upload / replace profile picture
const uploadProfilePicture = async (file) => {
  const formData = new FormData();
  formData.append('avatar', file);
  const response = await API.post('/auth/profile/avatar', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });
  triggerNotificationRefresh();
  return response.data;
};

// Remove profile picture
const removeProfilePicture = async () => {
  const response = await API.delete('/auth/profile/avatar');
  triggerNotificationRefresh();
  return response.data;
};

// Change password (local accounts)
const changePassword = async (passwordData) => {
  const response = await API.put('/auth/change-password', passwordData);
  triggerNotificationRefresh();
  return response.data;
};

// Get settings
const getSettings = async () => {
  const response = await API.get('/auth/settings');
  return response.data;
};

// Update settings (theme, currency, regional, notifications)
const updateSettings = async (settingsData) => {
  const response = await API.put('/auth/settings', settingsData);
  triggerNotificationRefresh();
  return response.data;
};

// Export full personal financial data
const exportPersonalData = async () => {
  const response = await API.get('/auth/export-data');
  return response.data;
};

// Delete personal financial records while keeping account
const deleteAccountData = async (confirmText) => {
  const response = await API.delete('/auth/data', { data: { confirmText } });
  triggerNotificationRefresh();
  return response.data;
};

// Permanently delete account
const deleteAccount = async (payload) => {
  const response = await API.delete('/auth/account', { data: payload });
  return response.data;
};

// Global search across transactions, expenses, income, categories, and budgets
const globalSearch = async (query) => {
  const response = await API.get(`/search?q=${encodeURIComponent(query)}`);
  return response.data;
};

const authService = {
  register,
  login,
  demoLogin,
  googleLogin,
  appleLogin,
  logout,
  verifyEmail,
  resendVerificationCode,
  forgotPassword,
  resetPassword,
  getProfile,
  updateProfile,
  uploadProfilePicture,
  removeProfilePicture,
  changePassword,
  getSettings,
  updateSettings,
  exportPersonalData,
  deleteAccountData,
  deleteAccount,
  globalSearch
};

export default authService;
