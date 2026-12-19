const User = require('../models/User');
const Transaction = require('../models/Transaction');
const Category = require('../models/Category');
const Budget = require('../models/Budget');
const Goal = require('../models/Goal');
const Notification = require('../models/Notification');
const Expense = require('../models/Expense');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { OAuth2Client } = require('google-auth-library');
const appleSignin = require('apple-signin-auth');
const { sendVerificationEmail } = require('../utils/emailService');
const { saveAvatarBuffer, deleteLocalAvatar } = require('../middleware/uploadMiddleware');
const { DEMO_EMAIL, seedDemoData } = require('../scripts/seedDemoData');
const { notifyAccountEvent } = require('../services/notificationService');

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

const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};

const formatUserResponse = (user) => ({
  _id: user._id,
  name: user.fullName,
  fullName: user.fullName,
  email: user.email,
  profilePicture: user.profilePicture || '',
  phone: user.phone || '',
  location: user.location || '',
  currency: user.currency || 'LKR',
  accountType: user.accountType || (user.isDemo ? 'demo' : 'standard'),
  isDemo: Boolean(user.isDemo || user.accountType === 'demo'),
  bio: user.bio || '',
  authProvider: user.authProvider || 'local',
  isVerified: Boolean(user.isVerified),
  settings: normalizeSettings(user.settings),
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Check if user exists
    const userExists = await User.findOne({ email: normalizedEmail });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists with this email' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
    const verificationExpires = new Date(Date.now() + 10 * 60 * 1000);

    // Create user (map frontend 'name' to backend 'fullName')
    const user = await User.create({
      fullName: name.trim(),
      email: normalizedEmail,
      passwordHash,
      authProvider: 'local',
      isVerified: false,
      verificationCode,
      verificationExpires
    });

    if (user) {
      await sendVerificationEmail(user.email, verificationCode);
      res.status(201).json({
        _id: user.id,
        name: user.fullName,
        email: user.email,
        message: 'Registration successful. Please check your email for the verification code.'
      });
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server error during registration', error: error.message });
  }
};

// @desc    Authenticate a user
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    const normalizedEmail = (email || '').trim().toLowerCase();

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

    // Compare plain password with hashed password
    if (await bcrypt.compare(password, user.passwordHash)) {
      // CHECK IF VERIFIED
      if (!user.isVerified) {
        return res.status(403).json({ message: 'Please verify your email before logging in.' });
      }

      const token = generateToken(user._id);

      return res.json({
        token,
        user: formatUserResponse(user)
      });
    }

    return res.status(401).json({ message: 'Invalid email or password' });
  } catch (error) {
    res.status(500).json({ message: 'Server error during login', error: error.message });
  }
};

// @desc    Authenticate with Google
// @route   POST /api/auth/google
// @access  Public
const googleLogin = async (req, res) => {
  try {
    const { tokenId, accessToken } = req.body;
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

    const normalizedEmail = (email || '').trim().toLowerCase();
    let user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      user = await User.create({
        fullName: name || 'Google User',
        email: normalizedEmail,
        profilePicture: picture || '',
        authProvider: 'google',
        googleId,
        isVerified: true
      });
    } else if (!user.profilePicture && picture) {
      user.profilePicture = picture;
      await user.save();
    }

    const token = generateToken(user._id);

    res.status(200).json({
      token,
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
    const { identityToken, user: appleUser } = req.body;

    const appleIdTokenClaims = await appleSignin.verifyIdToken(identityToken, {
      audience: process.env.APPLE_CLIENT_ID,
      ignoreExpiration: true,
    });

    const normalizedEmail = (appleIdTokenClaims.email || '').trim().toLowerCase();
    const appleId = appleIdTokenClaims.sub;

    let name = 'Apple User';
    if (appleUser && appleUser.name) {
      name = `${appleUser.name.firstName} ${appleUser.name.lastName}`.trim();
    }

    let user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      user = await User.create({
        fullName: name,
        email: normalizedEmail,
        authProvider: 'apple',
        appleId,
        isVerified: true
      });
    }

    const token = generateToken(user._id);

    res.status(200).json({
      token,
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
    const { email } = req.body;
    const normalizedEmail = (email || '').trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });

    if (!user) return res.status(400).json({ message: 'User not found' });
    if (user.isVerified) return res.status(400).json({ message: 'Email already verified' });

    const newCode = Math.floor(100000 + Math.random() * 900000).toString();
    user.verificationCode = newCode;
    user.verificationExpires = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();

    await sendVerificationEmail(user.email, newCode);
    res.status(200).json({ message: 'A new verification code has been sent to your email.' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get authenticated user profile
// @route   GET /api/auth/profile
// @access  Private
const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select(
      '-passwordHash -verificationCode -verificationExpires'
    );

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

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

module.exports = {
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
};
