const express = require('express');
const router = express.Router();
const {
  registerUser,
  loginUser,
  demoLogin,
  googleLogin,
  appleLogin,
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
  getMyConsents,
  exportPersonalData,
  deleteAccountData,
  deleteAccount
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const { handleAvatarUpload } = require('../middleware/uploadMiddleware');
const { createRateLimiter } = require('../middleware/rateLimitMiddleware');

const loginLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: 'Too many login attempts. Please wait a few minutes and try again.',
});

const registerLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 15,
  message: 'Too many registration requests. Please wait a few minutes before trying again.',
});

const recoveryLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: 'Too many password recovery or verification requests. Please try again shortly.',
});

// POST /api/auth/register
router.post('/register', registerLimiter, registerUser);

// POST /api/auth/login
router.post('/login', loginLimiter, loginUser);

// POST /api/auth/demo-login (development-only 1-click demo activation)
router.post('/demo-login', demoLogin);

// POST /api/auth/google
router.post('/google', loginLimiter, googleLogin);

// POST /api/auth/apple
router.post('/apple', loginLimiter, appleLogin);

// POST /api/auth/verify
router.post('/verify', recoveryLimiter, verifyEmail);

// POST /api/auth/resend-code
router.post('/resend-code', recoveryLimiter, resendVerificationCode);

// POST /api/auth/forgot-password
router.post('/forgot-password', recoveryLimiter, forgotPassword);

// POST /api/auth/reset-password
router.post('/reset-password', recoveryLimiter, resetPassword);

// Authenticated profile & security routes (scoped strictly to req.user)
router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfile);
router.post('/profile/avatar', protect, handleAvatarUpload, uploadProfilePicture);
router.delete('/profile/avatar', protect, removeProfilePicture);
router.put('/change-password', protect, changePassword);
router.get('/settings', protect, getSettings);
router.put('/settings', protect, updateSettings);
router.get('/consents', protect, getMyConsents);
router.get('/export-data', protect, exportPersonalData);
router.delete('/data', protect, deleteAccountData);
router.delete('/account', protect, deleteAccount);

module.exports = router;
