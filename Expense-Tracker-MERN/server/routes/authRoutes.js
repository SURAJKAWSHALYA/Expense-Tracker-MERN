const express = require('express');
const router = express.Router();
const { registerUser, loginUser, googleLogin, appleLogin, verifyEmail, resendVerificationCode } = require('../controllers/authController');

// POST /api/auth/register
router.post('/register', registerUser);

// POST /api/auth/login
router.post('/login', loginUser);

// POST /api/auth/google
router.post('/google', googleLogin);

// POST /api/auth/apple
router.post('/apple', appleLogin);

// POST /api/auth/verify
router.post('/verify', verifyEmail);

// POST /api/auth/resend-code
router.post('/resend-code', resendVerificationCode);

module.exports = router;
