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
  getProfile,
  updateProfile,
  uploadProfilePicture,
  removeProfilePicture,
  changePassword,
  getSettings,
  updateSettings,
  exportPersonalData,
  deleteAccountData,
  deleteAccount
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const { handleAvatarUpload } = require('../middleware/uploadMiddleware');

// POST /api/auth/register
router.post('/register', registerUser);

// POST /api/auth/login
router.post('/login', loginUser);

// POST /api/auth/demo-login (development-only 1-click demo activation)
router.post('/demo-login', demoLogin);

// POST /api/auth/google
router.post('/google', googleLogin);

// POST /api/auth/apple
router.post('/apple', appleLogin);

// POST /api/auth/verify
router.post('/verify', verifyEmail);

// POST /api/auth/resend-code
router.post('/resend-code', resendVerificationCode);

// Authenticated profile & security routes (scoped strictly to req.user)
router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfile);
router.post('/profile/avatar', protect, handleAvatarUpload, uploadProfilePicture);
router.delete('/profile/avatar', protect, removeProfilePicture);
router.put('/change-password', protect, changePassword);
router.get('/settings', protect, getSettings);
router.put('/settings', protect, updateSettings);
router.get('/export-data', protect, exportPersonalData);
router.delete('/data', protect, deleteAccountData);
router.delete('/account', protect, deleteAccount);

module.exports = router;
