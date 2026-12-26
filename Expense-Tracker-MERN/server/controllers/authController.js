const crypto = require('crypto');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const Category = require('../models/Category');
const Budget = require('../models/Budget');
const Goal = require('../models/Goal');
const Notification = require('../models/Notification');
const Expense = require('../models/Expense');
const Subscription = require('../models/Subscription');
const LegalConsent = require('../models/LegalConsent');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { OAuth2Client } = require('google-auth-library');
const appleSignin = require('apple-signin-auth');
const { sendVerificationEmail, sendPasswordResetEmail, sendWelcomeEmail } = require('../utils/emailService');
const { saveAvatarBuffer, deleteLocalAvatar } = require('../middleware/uploadMiddleware');
const { DEMO_EMAIL, seedDemoData } = require('../scripts/seedDemoData');
const { notifyAccountEvent } = require('../services/notificationService');
const {
  LEGAL_TERMS_VERSION,
  LEGAL_PRIVACY_VERSION,
  getPlanById,
} = require('../config/plans');
const { resolveUserSubscription } = require('../middleware/entitlementMiddleware');

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const SUPPORTED_CURRENCIES = new Set(['LKR', 'USD', 'EUR', 'GBP', 'AUD', 'INR', 'SGD', 'AED']);
const VALID_THEMES = new Set(['light', 'dark', 'system']);
const VALID_DATE_FORMATS = new Set(['DD/MM/YYYY', 'MM/DD/YYYY', 'YYYY-MM-DD']);
const VALID_TIME_FORMATS = new Set(['12h', '24h']);
const VALID_LANGUAGES = new Set(['en', 'si', 'ta']);
const VALID_NUMBER_FORMATS = new Set(['standard', 'space', 'compact']);

const normalizeSettings = (raw = {}) => ({
  theme: VALID_THEMES.has(raw?.theme) ? raw.theme : 'dark',
  regional: {
    dateFormat: VALID_DATE_FORMATS.has(raw?.regional?.dateFormat) ? raw.regional.dateFormat : 'DD/MM/YYYY',
    timeFormat: VALID_TIME_FORMATS.has(raw?.regional?.timeFormat) ? raw.regional.timeFormat : '12h',
    language: VALID_LANGUAGES.has(raw?.regional?.language) ? raw.regional.language : 'en',
    numberFormat: VALID_NUMBER_FORMATS.has(raw?.regional?.numberFormat) ? raw.regional.numberFormat : 'standard',
  },
  notifications: {
    budgetAlerts: raw?.notifications?.budgetAlerts !== false,
    expenseNotifications: raw?.notifications?.expenseNotifications !== false,
    incomeNotifications: raw?.notifications?.incomeNotifications !== false,
    goalNotifications: raw?.notifications?.goalNotifications !== false,
    accountNotifications: raw?.notifications?.accountNotifications !== false,
  },
});

const generateToken = (userId, rememberMe = true) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: rememberMe ? '30d' : '24h',
  });
};

const WEAK_PASSWORDS = new Set([
  '123456',
  '1234567',
  '12345678',
  '123456789',
  'password',
  'password1',
  'password123',
  'qwerty123',
  'admin123',
  'letmein1',
  'welcome1',
  'coinkeeper',
]);

function isAdminUser(user) {
  const adminEmails = String(process.env.ADMIN_EMAILS || '')
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  return user?.role === 'admin' || Boolean(user?.email && adminEmails.includes(String(user.email).toLowerCase()));
}

async function recordUserLegalConsent({
  user,
  req,
  termsVersion,
  privacyVersion,
  source = 'register',
}) {
  return LegalConsent.create({
    user: user._id,
    email: user.email,
    termsVersion: String(termsVersion || LEGAL_TERMS_VERSION).trim(),
    privacyVersion: String(privacyVersion || LEGAL_PRIVACY_VERSION).trim(),
    termsAccepted: true,
    privacyAccepted: true,
    acceptedAt: new Date(),
    ipAddress: req?.ip || '',
    userAgent: String(req?.headers?.['user-agent'] || '').slice(0, 250),
    source,
  });
}

const formatUserResponse = (user) => {
  const activePlanId = user.subscription?.planId || 'free';
  const plan = getPlanById(activePlanId) || getPlanById('free');
  const demoAccount = Boolean(user.isDemo || user.accountType === 'demo');
  const effectivePlan = demoAccount ? (getPlanById('pro') || plan) : plan;

  return {
    _id: user._id,
    name: user.fullName,
    fullName: user.fullName,
    email: user.email,
    profilePicture: user.profilePicture || '',
    phone: user.phone || '',
    location: user.location || '',
    currency: user.currency || 'LKR',
    accountType: user.accountType || (user.isDemo ? 'demo' : 'standard'),
    isDemo: demoAccount,
    role: isAdminUser(user) ? 'admin' : 'user',
    bio: user.bio || '',
    authProvider: user.authProvider || 'local',
    isVerified: Boolean(user.isVerified),
    subscription: {
      planId: plan.id,
      planName: demoAccount ? 'Free (Demo Showcase)' : plan.name,
      status: user.subscription?.status || 'active',
      billingCycle: user.subscription?.billingCycle || null,
      currentPeriodEnd: user.subscription?.currentPeriodEnd || null,
      pendingPlanId: user.subscription?.pendingPlanId || null,
      entitlements: effectivePlan.entitlements,
      limits: effectivePlan.limits,
    },
    planIntent: user.planIntent || null,
    settings: normalizeSettings(user.settings),
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
};

// @desc    Register a new user (with explicit legal consent & Free/Paid plan intent)
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      confirmPassword,
      termsAccepted,
      privacyAccepted,
      termsVersion,
      privacyVersion,
      selectedPlanId = 'free',
      selectedBillingCycle = 'monthly',
      selectedPaymentMode = 'one_time',
    } = req.body || {};

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Please provide your full name, email, and password.' });
    }

    const trimmedName = String(name).trim();
    if (trimmedName.length < 2 || trimmedName.length > 80) {
      return res.status(400).json({ message: 'Full name must be between 2 and 80 characters.' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(normalizedEmail)) {
      return res.status(400).json({ message: 'Please enter a valid email address.' });
    }

    if (typeof password !== 'string' || password.length < 8) {
      return res.status(400).json({ message: 'Password must be at least 8 characters long.' });
    }
    if (password.length > 128) {
      return res.status(400).json({ message: 'Password must not exceed 128 characters.' });
    }
    if (WEAK_PASSWORDS.has(password.toLowerCase()) || !/[a-zA-Z]/.test(password) || !/[0-9!@#$%^&*(),.?":{}|<>_\-]/.test(password)) {
      return res.status(400).json({
        message: 'Please choose a stronger password containing at least 8 characters with letters and a number or symbol.',
      });
    }
    if (confirmPassword !== undefined && password !== confirmPassword) {
      return res.status(400).json({ message: 'Passwords do not match.' });
    }

    if (termsAccepted !== true || privacyAccepted !== true) {
      return res.status(400).json({
        message: 'You must explicitly accept the Terms & Conditions and acknowledge the Privacy Policy before creating an account.',
      });
    }

    // Check if user exists (prevent duplicate accounts)
    const userExists = await User.findOne({ email: normalizedEmail });
    if (userExists) {
      return res.status(400).json({ message: 'An account already exists with this email address.' });
    }

    const requestedPlan = getPlanById(selectedPlanId) || getPlanById('free');
    const safeBillingCycle = ['monthly', 'yearly'].includes(selectedBillingCycle) ? selectedBillingCycle : 'monthly';
    const safePaymentMode = ['one_time', 'recurring'].includes(selectedPaymentMode) ? selectedPaymentMode : 'one_time';

    // Hash password securely
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
    const verificationExpires = new Date(Date.now() + 10 * 60 * 1000);

    // Always start on Free until email verification AND verified PayHere payment settlement
    const user = await User.create({
      fullName: trimmedName,
      email: normalizedEmail,
      passwordHash,
      authProvider: 'local',
      isVerified: false,
      subscription: {
        planId: 'free',
        status: 'active',
        billingCycle: null,
        pendingPlanId: requestedPlan.id !== 'free' ? requestedPlan.id : null,
      },
      planIntent: {
        planId: requestedPlan.id,
        billingCycle: safeBillingCycle,
        paymentMode: safePaymentMode,
      },
      verificationCode,
      verificationExpires,
    });

    const consent = await recordUserLegalConsent({
      user,
      req,
      termsVersion,
      privacyVersion,
      source: 'register',
    });

    try {
      await sendVerificationEmail(user.email, verificationCode);
    } catch (mailError) {
      await Promise.all([
        LegalConsent.deleteOne({ _id: consent._id }),
        User.deleteOne({ _id: user._id }),
      ]);
      const statusCode = mailError.code === 'EMAIL_AUTH_FAILED' || mailError.code === 'EMAIL_SEND_FAILED' ? 503 : 500;
      return res.status(statusCode).json({
        message: mailError.message || 'Unable to send verification email. Please try again shortly.',
      });
    }

    await sendWelcomeEmail(user.email, user.fullName);

    return res.status(201).json({
      _id: user.id,
      name: user.fullName,
      email: user.email,
      selectedPlan: requestedPlan.id,
      billingCycle: safeBillingCycle,
      paymentMode: safePaymentMode,
      requiresVerification: true,
      message: 'Registration successful. Please check your email for the 6-digit verification code.',
    });
  } catch (error) {
    return res.status(500).json({ message: 'Server error during registration', error: error.message });
  }
};

const MAX_FAILED_ATTEMPTS = 5;
const LOCK_DURATION_MS = 15 * 60 * 1000;

/**
 * Synchronize user.subscription using centralized entitlement resolution.
 */
const syncUserSubscriptionState = async (user) => {
  const resolved = await resolveUserSubscription(user);
  user.subscription = {
    planId: resolved.planId,
    status: resolved.status,
    billingCycle: resolved.billingCycle,
    currentPeriodEnd: resolved.currentPeriodEnd,
    pendingPlanId: resolved.pendingPlanId,
  };
  return resolved.subscription;
};

// @desc    Authenticate a user
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
  try {
    const { email, password, rememberMe } = req.body || {};
    const normalizedEmail = String(email || '').trim().toLowerCase();

    if (!normalizedEmail || typeof password !== 'string' || !password) {
      return res.status(400).json({ message: 'Please provide both email and password.' });
    }

    // Check for user email
    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    if (!user.passwordHash) {
      return res.status(401).json({
        message: `This account uses ${user.authProvider || 'social'} sign-in. Please continue with ${user.authProvider || 'your social provider'}.`
      });
    }

    if (user.lockUntil && user.lockUntil > new Date()) {
      const retryMinutes = Math.max(1, Math.ceil((user.lockUntil.getTime() - Date.now()) / 60000));
      return res.status(429).json({
        message: `Too many failed login attempts. Try again in ${retryMinutes} minute${retryMinutes > 1 ? 's' : ''}.`,
      });
    }

    const passwordMatches = await bcrypt.compare(password, user.passwordHash);
    if (!passwordMatches) {
      const nextAttempts = (user.failedLoginAttempts || 0) + 1;
      user.failedLoginAttempts = nextAttempts;
      if (nextAttempts >= MAX_FAILED_ATTEMPTS) {
        user.lockUntil = new Date(Date.now() + LOCK_DURATION_MS);
      }
      await user.save();

      if (user.lockUntil && user.lockUntil > new Date()) {
        return res.status(429).json({
          message: 'Too many failed login attempts. Your account has been temporarily locked for 15 minutes.',
        });
      }
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // Reset failure tracking once password verifies
    if (user.failedLoginAttempts > 0 || user.lockUntil) {
      user.failedLoginAttempts = 0;
      user.lockUntil = null;
      await user.save();
    }

    // CHECK IF VERIFIED
    if (!user.isVerified) {
      return res.status(403).json({
        message: 'Please verify your email before logging in.',
        requiresVerification: true,
        email: user.email,
      });
    }

    await syncUserSubscriptionState(user);

    const remember = rememberMe !== false;
    const token = generateToken(user._id, remember);

    return res.json({
      token,
      rememberMe: remember,
      user: formatUserResponse(user)
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error during login', error: error.message });
  }
};

// @desc    Authenticate with Google
// @route   POST /api/auth/google
// @access  Public
const googleLogin = async (req, res) => {
  try {
    const {
      tokenId,
      accessToken,
      termsAccepted,
      privacyAccepted,
      termsVersion,
      privacyVersion,
      selectedPlanId,
      selectedBillingCycle,
      selectedPaymentMode,
    } = req.body || {};
    let email, name, googleId, picture;

    if (tokenId) {
      const ticket = await googleClient.verifyIdToken({
        idToken: tokenId,
        audience: process.env.GOOGLE_CLIENT_ID,
      });
      const payload = ticket.getPayload();
      email = payload.email;
      name = payload.name;
      googleId = payload.sub;
      picture = payload.picture;
    } else if (accessToken) {
      const response = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
        headers: { Authorization: `Bearer ${accessToken}` }
      });
      if (!response.ok) throw new Error('Invalid access token');
      const payload = await response.json();
      email = payload.email;
      name = payload.name;
      googleId = payload.sub;
      picture = payload.picture;
    } else {
      return res.status(400).json({ message: 'No token provided' });
    }

    if (!process.env.GOOGLE_CLIENT_ID) {
      return res.status(503).json({ message: 'Google Sign-In is not configured on this server.' });
    }

    const normalizedEmail = (email || '').trim().toLowerCase();
    if (!normalizedEmail) {
      return res.status(400).json({ message: 'Google account did not provide an email address.' });
    }

    let user = await User.findOne({ email: normalizedEmail });
    let isNewUser = false;

    if (!user) {
      isNewUser = true;
      const requestedPlan = getPlanById(selectedPlanId) || getPlanById('free');
      const safeBillingCycle = ['monthly', 'yearly'].includes(selectedBillingCycle) ? selectedBillingCycle : 'monthly';
      const safePaymentMode = ['one_time', 'recurring'].includes(selectedPaymentMode) ? selectedPaymentMode : 'one_time';

      user = await User.create({
        fullName: name || 'Google User',
        email: normalizedEmail,
        profilePicture: picture || '',
        authProvider: 'google',
        googleId,
        isVerified: true,
        subscription: {
          planId: 'free',
          status: 'active',
          pendingPlanId: requestedPlan.id !== 'free' ? requestedPlan.id : null,
        },
        planIntent: {
          planId: requestedPlan.id,
          billingCycle: safeBillingCycle,
          paymentMode: safePaymentMode,
        },
      });

      await recordUserLegalConsent({
        user,
        req,
        termsVersion,
        privacyVersion,
        source: 'google',
      });
      await sendWelcomeEmail(user.email, user.fullName);
    } else {
      let dirty = false;
      if (!user.profilePicture && picture) {
        user.profilePicture = picture;
        dirty = true;
      }
      if (!user.googleId && googleId) {
        user.googleId = googleId;
        dirty = true;
      }
      if (!user.isVerified) {
        user.isVerified = true;
        dirty = true;
      }
      if (dirty) await user.save();

      if (termsAccepted && privacyAccepted) {
        await recordUserLegalConsent({
          user,
          req,
          termsVersion,
          privacyVersion,
          source: 'google',
        });
      }
    }

    await syncUserSubscriptionState(user);
    const token = generateToken(user._id);

    res.status(200).json({
      token,
      isNewUser,
      user: formatUserResponse(user)
    });
  } catch (error) {
    console.error('Google Login Error:', error);
    res.status(500).json({ message: 'Google authentication failed', error: error.message });
  }
};

// @desc    Authenticate with Apple
// @route   POST /api/auth/apple
// @access  Public
const appleLogin = async (req, res) => {
  try {
    if (!process.env.APPLE_CLIENT_ID) {
      return res.status(503).json({ message: 'Apple Sign-In is not configured on this server.' });
    }

    const { identityToken, user: appleUser } = req.body || {};
    if (!identityToken) {
      return res.status(400).json({ message: 'Missing Apple identity token.' });
    }

    const appleIdTokenClaims = await appleSignin.verifyIdToken(identityToken, {
      audience: process.env.APPLE_CLIENT_ID,
      ignoreExpiration: false,
    });

    const normalizedEmail = (appleIdTokenClaims.email || '').trim().toLowerCase();
    const appleId = appleIdTokenClaims.sub;

    let name = 'Apple User';
    if (appleUser && appleUser.name) {
      name = `${appleUser.name.firstName || ''} ${appleUser.name.lastName || ''}`.trim() || 'Apple User';
    }

    let user = await User.findOne({ email: normalizedEmail });
    let isNewUser = false;

    if (!user) {
      isNewUser = true;
      user = await User.create({
        fullName: name,
        email: normalizedEmail,
        authProvider: 'apple',
        appleId,
        isVerified: true
      });
    } else if (!user.appleId && appleId) {
      user.appleId = appleId;
      user.isVerified = true;
      await user.save();
    }

    await syncUserSubscriptionState(user);
    const token = generateToken(user._id);

    res.status(200).json({
      token,
      isNewUser,
      user: formatUserResponse(user)
    });
  } catch (error) {
    console.error('Apple Login Error:', error);
    res.status(500).json({ message: 'Apple authentication failed', error: error.message });
  }
};

// @desc    Verify Email
// @route   POST /api/auth/verify
// @access  Public
const verifyEmail = async (req, res) => {
  try {
    const { email, code } = req.body;
    const normalizedEmail = (email || '').trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });
    if (!user) return res.status(400).json({ message: 'User not found' });
    if (user.isVerified) return res.status(400).json({ message: 'Email is already verified' });

    if (user.verificationCode !== code) {
      return res.status(400).json({ message: 'Invalid verification code' });
    }

    if (user.verificationExpires < new Date()) {
      return res.status(400).json({ message: 'Verification code has expired. Please request a new one.' });
    }

    user.isVerified = true;
    user.verificationCode = undefined;
    user.verificationExpires = undefined;
    if (!user.subscription?.planId) {
      user.subscription = { planId: 'free', status: 'active' };
    }
    await user.save();

    await notifyAccountEvent(
      user._id,
      'security_alert',
      'Email address verified',
      'Your account email verification was completed successfully.',
      'success',
      '/profile',
      `email_verified:${user._id}`
    );

    // Automatically log them in by generating a token
    const token = generateToken(user._id);

    res.status(200).json({
      message: 'Email verified successfully!',
      token,
      planIntent: user.planIntent || { planId: 'free', billingCycle: 'monthly', paymentMode: 'one_time' },
      user: formatUserResponse(user)
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Resend Verification Code
// @route   POST /api/auth/resend-code
// @access  Public
const resendVerificationCode = async (req, res) => {
  try {
    const { email } = req.body || {};
    const normalizedEmail = String(email || '').trim().toLowerCase();
    if (!normalizedEmail || !/^\S+@\S+\.\S+$/.test(normalizedEmail)) {
      return res.status(400).json({ message: 'Please provide a valid email address.' });
    }

    const user = await User.findOne({ email: normalizedEmail });

    if (!user) return res.status(400).json({ message: 'No account found for that email address.' });
    if (user.isVerified) return res.status(400).json({ message: 'Email already verified.' });

    const newCode = Math.floor(100000 + Math.random() * 900000).toString();
    user.verificationCode = newCode;
    user.verificationExpires = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();

    try {
      await sendVerificationEmail(user.email, newCode);
    } catch (mailError) {
      const statusCode = mailError.code === 'EMAIL_AUTH_FAILED' || mailError.code === 'EMAIL_SEND_FAILED' ? 503 : 500;
      return res.status(statusCode).json({
        message: mailError.message || 'Unable to deliver verification email right now. Please try again shortly.',
      });
    }

    return res.status(200).json({ message: 'A new verification code has been sent to your email.' });
  } catch (error) {
    return res.status(500).json({ message: 'Unable to process verification code request.' });
  }
};

// @desc    Request password reset link (single-use, 15m expiring SHA-256 token)
// @route   POST /api/auth/forgot-password
// @access  Public
const forgotPassword = async (req, res) => {
  const genericResponse = {
    message: 'If an account matches that email address, a password reset link has been sent.',
  };

  try {
    const { email } = req.body || {};
    const normalizedEmail = String(email || '').trim().toLowerCase();

    if (!normalizedEmail || !/^\S+@\S+\.\S+$/.test(normalizedEmail)) {
      return res.status(400).json({ message: 'Please enter a valid email address.' });
    }

    const user = await User.findOne({ email: normalizedEmail });
    if (!user || user.isDemo || user.accountType === 'demo') {
      return res.status(200).json(genericResponse);
    }

    // Only local accounts with a passwordHash support password recovery
    if (user.authProvider && user.authProvider !== 'local' && !user.passwordHash) {
      return res.status(200).json(genericResponse);
    }

    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');

    user.resetPasswordTokenHash = tokenHash;
    user.resetPasswordExpires = new Date(Date.now() + 15 * 60 * 1000);
    await user.save();

    const clientBase = String(process.env.CLIENT_URL || 'http://localhost:5173')
      .split(',')[0]
      .trim()
      .replace(/\/+$/, '');
    const resetUrl = `${clientBase}/reset-password?token=${rawToken}`;

    try {
      await sendPasswordResetEmail(user.email, resetUrl);
    } catch {
      // Do not leak mail delivery issues or reset tokens to caller or logs
    }

    return res.status(200).json(genericResponse);
  } catch (error) {
    return res.status(500).json({ message: 'Unable to process password recovery request.' });
  }
};

// @desc    Reset password using single-use token
// @route   POST /api/auth/reset-password
// @access  Public
const resetPassword = async (req, res) => {
  try {
    const { token, password, confirmPassword } = req.body || {};

    if (!token || typeof token !== 'string' || token.trim().length < 16) {
      return res.status(400).json({ message: 'Invalid or missing password reset token.' });
    }
    if (!password || typeof password !== 'string' || password.length < 6) {
      return res.status(400).json({ message: 'New password must be at least 6 characters.' });
    }
    if (password.length > 128) {
      return res.status(400).json({ message: 'New password must not exceed 128 characters.' });
    }
    if (confirmPassword !== undefined && password !== confirmPassword) {
      return res.status(400).json({ message: 'Passwords do not match.' });
    }

    const tokenHash = crypto.createHash('sha256').update(token.trim()).digest('hex');

    const user = await User.findOne({
      resetPasswordTokenHash: tokenHash,
      resetPasswordExpires: { $gt: new Date() },
    });

    if (!user) {
      return res.status(400).json({
        message: 'This password reset link is invalid or has expired. Please request a new one.',
      });
    }

    const salt = await bcrypt.genSalt(10);
    user.passwordHash = await bcrypt.hash(password, salt);
    user.resetPasswordTokenHash = undefined;
    user.resetPasswordExpires = undefined;
    user.failedLoginAttempts = 0;
    user.lockUntil = null;
    await user.save();

    await notifyAccountEvent(
      user._id,
      'password_changed',
      'Password reset completed',
      'Your account password was reset using a recovery link.',
      'warning',
      '/profile',
      `password_reset:${user._id}:${Date.now()}`
    );

    return res.status(200).json({
      message: 'Your password has been reset successfully. You can now sign in with your new password.',
    });
  } catch (error) {
    return res.status(500).json({ message: 'Unable to reset password. Please try again.' });
  }
};

// @desc    Get authenticated user profile
// @route   GET /api/auth/profile
// @access  Private
const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select(
      '-passwordHash -verificationCode -verificationExpires -resetPasswordTokenHash -resetPasswordExpires'
    );

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    await syncUserSubscriptionState(user);
    return res.status(200).json({ user: formatUserResponse(user) });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to load profile', error: error.message });
  }
};

// @desc    Update authenticated user profile fields
// @route   PUT /api/auth/profile
// @access  Private
const updateProfile = async (req, res) => {
  try {
    const { fullName, phone, location, currency, bio } = req.body;

    const user = await User.findById(req.user._id).select(
      '-passwordHash -verificationCode -verificationExpires'
    );

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (fullName !== undefined) {
      const trimmedName = String(fullName).trim();
      if (trimmedName.length < 2 || trimmedName.length > 80) {
        return res.status(400).json({ message: 'Full name must be between 2 and 80 characters.' });
      }
      user.fullName = trimmedName;
    }

    if (phone !== undefined) {
      const trimmedPhone = String(phone).trim();
      if (trimmedPhone.length > 25 || (trimmedPhone && !/^[+\d\s().-]+$/.test(trimmedPhone))) {
        return res.status(400).json({ message: 'Please enter a valid phone number.' });
      }
      user.phone = trimmedPhone;
    }

    if (location !== undefined) {
      const trimmedLocation = String(location).trim();
      if (trimmedLocation.length > 80) {
        return res.status(400).json({ message: 'Location must not exceed 80 characters.' });
      }
      user.location = trimmedLocation;
    }

    if (currency !== undefined) {
      const normalizedCurrency = String(currency).trim().toUpperCase();
      if (!SUPPORTED_CURRENCIES.has(normalizedCurrency)) {
        return res.status(400).json({ message: 'Unsupported currency selection.' });
      }
      user.currency = normalizedCurrency;
    }

    if (bio !== undefined) {
      const trimmedBio = String(bio).trim();
      if (trimmedBio.length > 200) {
        return res.status(400).json({ message: 'Bio must not exceed 200 characters.' });
      }
      user.bio = trimmedBio;
    }

    await user.save();

    await notifyAccountEvent(
      user._id,
      'profile_updated',
      'Profile information updated',
      'Your personal details or display currency preferences were updated.',
      'info',
      '/profile'
    );

    return res.status(200).json({
      message: 'Profile updated successfully.',
      user: formatUserResponse(user)
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to update profile', error: error.message });
  }
};

// @desc    Upload or replace profile picture
// @route   POST /api/auth/profile/avatar
// @access  Private
const uploadProfilePicture = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Please select an image file to upload.' });
    }

    const user = await User.findById(req.user._id).select(
      '-passwordHash -verificationCode -verificationExpires'
    );

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const previousAvatar = user.profilePicture;
    const newAvatarUrl = await saveAvatarBuffer(user._id, req.file.buffer);

    user.profilePicture = newAvatarUrl;
    await user.save();

    // Remove previous locally uploaded avatar after DB persistence succeeds
    if (previousAvatar && previousAvatar !== newAvatarUrl) {
      await deleteLocalAvatar(previousAvatar);
    }

    await notifyAccountEvent(
      user._id,
      'profile_updated',
      'Profile picture updated',
      'Your CoinKeeper LK profile avatar was changed.',
      'info',
      '/profile'
    );

    return res.status(200).json({
      message: 'Profile picture updated successfully.',
      user: formatUserResponse(user)
    });
  } catch (error) {
    return res.status(400).json({ message: error.message || 'Failed to upload profile picture' });
  }
};

// @desc    Remove profile picture
// @route   DELETE /api/auth/profile/avatar
// @access  Private
const removeProfilePicture = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select(
      '-passwordHash -verificationCode -verificationExpires'
    );

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const previousAvatar = user.profilePicture;
    user.profilePicture = '';
    await user.save();

    if (previousAvatar) {
      await deleteLocalAvatar(previousAvatar);
    }

    await notifyAccountEvent(
      user._id,
      'profile_updated',
      'Profile picture removed',
      'Your custom profile picture was removed.',
      'info',
      '/profile'
    );

    return res.status(200).json({
      message: 'Profile picture removed successfully.',
      user: formatUserResponse(user)
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to remove profile picture', error: error.message });
  }
};

// @desc    Change password for local accounts
// @route   PUT /api/auth/change-password
// @access  Private
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.authProvider !== 'local' || !user.passwordHash) {
      return res.status(403).json({
        message: `Password changes are not available for ${user.authProvider} accounts. Please manage your credentials through your ${user.authProvider} provider.`
      });
    }

    if (!currentPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({ message: 'Please fill in all password fields.' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ message: 'New password must be at least 6 characters long.' });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({ message: 'New passwords do not match.' });
    }

    const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!isMatch) {
      return res.status(400).json({ message: 'Current password is incorrect.' });
    }

    if (currentPassword === newPassword) {
      return res.status(400).json({ message: 'New password must be different from your current password.' });
    }

    const salt = await bcrypt.genSalt(10);
    user.passwordHash = await bcrypt.hash(newPassword, salt);
    await user.save();

    await notifyAccountEvent(
      user._id,
      'password_changed',
      'Password changed',
      'Your account password was updated. If this was not you, review your security settings immediately.',
      'warning',
      '/profile'
    );

    return res.status(200).json({ message: 'Password updated successfully.' });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to update password', error: error.message });
  }
};

// @desc    Activate development demo account & seed sample LKR data if needed
// @route   POST /api/auth/demo-login
// @access  Public (Development only)
const demoLogin = async (req, res) => {
  try {
    if (process.env.NODE_ENV === 'production') {
      return res.status(403).json({
        message: 'Demo mode is only available in development environments.'
      });
    }

    const { reset = false } = req.body || {};

    let demoUser = await User.findOne({
      email: DEMO_EMAIL,
      isDemo: true,
      accountType: 'demo'
    });

    const txCount = demoUser ? await Transaction.countDocuments({ user: demoUser._id }) : 0;

    if (!demoUser || reset === true || txCount === 0) {
      await seedDemoData({ useExistingConnection: true });
      demoUser = await User.findOne({
        email: DEMO_EMAIL,
        isDemo: true,
        accountType: 'demo'
      });
    }

    if (!demoUser) {
      return res.status(500).json({ message: 'Failed to initialize demo account.' });
    }

    const token = generateToken(demoUser._id);

    return res.status(200).json({
      token,
      user: formatUserResponse(demoUser),
      demoActivated: true
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message || 'Failed to activate demo mode.'
    });
  }
};

// @desc    Get authenticated user settings
// @route   GET /api/auth/settings
// @access  Private
const getSettings = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('currency settings');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    return res.status(200).json({
      success: true,
      currency: user.currency || 'LKR',
      settings: normalizeSettings(user.settings),
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to load settings', error: error.message });
  }
};

// @desc    Save authenticated user settings (appearance, currency, regional, notifications)
// @route   PUT /api/auth/settings
// @access  Private
const updateSettings = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select(
      '-passwordHash -verificationCode -verificationExpires'
    );
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const { currency, theme, regional, notifications } = req.body || {};

    if (currency !== undefined) {
      const normalizedCurrency = String(currency).trim().toUpperCase();
      if (!SUPPORTED_CURRENCIES.has(normalizedCurrency)) {
        return res.status(400).json({ message: 'Unsupported currency selection.' });
      }
      user.currency = normalizedCurrency;
    }

    const currentSettings = normalizeSettings(user.settings);
    const nextSettings = {
      theme: theme !== undefined && VALID_THEMES.has(theme) ? theme : currentSettings.theme,
      regional: {
        dateFormat: regional?.dateFormat && VALID_DATE_FORMATS.has(regional.dateFormat)
          ? regional.dateFormat
          : currentSettings.regional.dateFormat,
        timeFormat: regional?.timeFormat && VALID_TIME_FORMATS.has(regional.timeFormat)
          ? regional.timeFormat
          : currentSettings.regional.timeFormat,
        language: regional?.language && VALID_LANGUAGES.has(regional.language)
          ? regional.language
          : currentSettings.regional.language,
        numberFormat: regional?.numberFormat && VALID_NUMBER_FORMATS.has(regional.numberFormat)
          ? regional.numberFormat
          : currentSettings.regional.numberFormat,
      },
      notifications: {
        budgetAlerts: notifications?.budgetAlerts !== undefined
          ? Boolean(notifications.budgetAlerts)
          : currentSettings.notifications.budgetAlerts,
        expenseNotifications: notifications?.expenseNotifications !== undefined
          ? Boolean(notifications.expenseNotifications)
          : currentSettings.notifications.expenseNotifications,
        incomeNotifications: notifications?.incomeNotifications !== undefined
          ? Boolean(notifications.incomeNotifications)
          : currentSettings.notifications.incomeNotifications,
        goalNotifications: notifications?.goalNotifications !== undefined
          ? Boolean(notifications.goalNotifications)
          : currentSettings.notifications.goalNotifications,
        accountNotifications: notifications?.accountNotifications !== undefined
          ? Boolean(notifications.accountNotifications)
          : currentSettings.notifications.accountNotifications,
      },
    };

    user.settings = nextSettings;
    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Settings saved successfully.',
      user: formatUserResponse(user),
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to save settings', error: error.message });
  }
};

// @desc    Export all personal financial data for authenticated user
// @route   GET /api/auth/export-data
// @access  Private
const exportPersonalData = async (req, res) => {
  try {
    const userId = req.user._id;
    const [user, categories, transactions, budgets, goals, notifications] = await Promise.all([
      User.findById(userId).select('-passwordHash -verificationCode -verificationExpires').lean(),
      Category.find({ user: userId }).lean(),
      Transaction.find({ user: userId }).populate('category', 'name').sort({ date: -1 }).lean(),
      Budget.find({ user: userId }).populate('category', 'name').lean(),
      Goal.find({ user: userId }).lean(),
      Notification.find({ user: userId }).sort({ createdAt: -1 }).lean(),
    ]);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const totalIncome = transactions
      .filter((t) => t.type === 'income')
      .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);
    const totalExpense = transactions
      .filter((t) => t.type === 'expense')
      .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);

    return res.status(200).json({
      success: true,
      exportedAt: new Date().toISOString(),
      user: formatUserResponse(user),
      summary: {
        currency: user.currency || 'LKR',
        totalIncome,
        totalExpense,
        netSavings: totalIncome - totalExpense,
        transactionCount: transactions.length,
        categoryCount: categories.length,
        budgetCount: budgets.length,
        goalCount: goals.length,
      },
      categories,
      transactions,
      budgets,
      goals,
      notifications,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to export financial data', error: error.message });
  }
};

// @desc    Delete user financial data while keeping account active
// @route   DELETE /api/auth/data
// @access  Private
const deleteAccountData = async (req, res) => {
  try {
    const { confirmText } = req.body || {};
    if (confirmText !== 'DELETE') {
      return res.status(400).json({ message: 'Please type DELETE to confirm clearing your financial data.' });
    }

    const userId = req.user._id;
    const [txRes, catRes, budgetRes, goalRes, notifRes, expRes] = await Promise.all([
      Transaction.deleteMany({ user: userId }),
      Category.deleteMany({ user: userId }),
      Budget.deleteMany({ user: userId }),
      Goal.deleteMany({ user: userId }),
      Notification.deleteMany({ user: userId }),
      Expense.deleteMany({ userId }),
    ]);

    await notifyAccountEvent(
      userId,
      'security_alert',
      'Account financial data cleared',
      'All transactions, categories, budgets, and savings goals were removed from your account.',
      'warning',
      '/settings'
    );

    return res.status(200).json({
      success: true,
      message: 'All personal financial data has been deleted.',
      deleted: {
        transactions: txRes.deletedCount,
        categories: catRes.deletedCount,
        budgets: budgetRes.deletedCount,
        goals: goalRes.deletedCount,
        notifications: notifRes.deletedCount,
        expenses: expRes.deletedCount,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to delete account data', error: error.message });
  }
};

// @desc    Delete user account and all owned records permanently
// @route   DELETE /api/auth/account
// @access  Private
const deleteAccount = async (req, res) => {
  try {
    const { confirmText, password } = req.body || {};
    if (confirmText !== 'DELETE') {
      return res.status(400).json({ message: 'Please type DELETE to confirm permanent account deletion.' });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.isDemo || user.accountType === 'demo') {
      return res.status(403).json({ message: 'The shared DEMO account cannot be permanently deleted from the UI.' });
    }

    if (user.authProvider === 'local' && user.passwordHash) {
      if (!password) {
        return res.status(400).json({ message: 'Please enter your current password to delete your account.' });
      }
      const match = await bcrypt.compare(password, user.passwordHash);
      if (!match) {
        return res.status(400).json({ message: 'Incorrect password.' });
      }
    }

    if (user.profilePicture) {
      await deleteLocalAvatar(user.profilePicture);
    }

    await Promise.all([
      Transaction.deleteMany({ user: user._id }),
      Category.deleteMany({ user: user._id }),
      Budget.deleteMany({ user: user._id }),
      Goal.deleteMany({ user: user._id }),
      Notification.deleteMany({ user: user._id }),
      Expense.deleteMany({ userId: user._id }),
      User.deleteOne({ _id: user._id }),
    ]);

    return res.status(200).json({
      success: true,
      message: 'Your account and associated financial data have been permanently deleted.',
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to delete account', error: error.message });
  }
};

// @desc    Get legal consent records accepted by authenticated user
// @route   GET /api/auth/consents
// @access  Private
const getMyConsents = async (req, res) => {
  try {
    const consents = await LegalConsent.find({ user: req.user._id })
      .sort({ acceptedAt: -1 })
      .lean();
    return res.status(200).json({
      success: true,
      currentVersions: {
        terms: LEGAL_TERMS_VERSION,
        privacy: LEGAL_PRIVACY_VERSION,
      },
      data: consents,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to load consent history', error: error.message });
  }
};

module.exports = {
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
};
