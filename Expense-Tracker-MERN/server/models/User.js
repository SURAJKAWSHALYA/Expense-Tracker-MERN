const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  fullName: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  passwordHash: {
    type: String,
    required: false
  },
  profilePicture: {
    type: String,
    default: '',
    trim: true
  },
  phone: {
    type: String,
    default: '',
    trim: true
  },
  location: {
    type: String,
    default: '',
    trim: true
  },
  currency: {
    type: String,
    default: 'LKR',
    trim: true
  },
  accountType: {
    type: String,
    enum: ['standard', 'demo'],
    default: 'standard'
  },
  isDemo: {
    type: Boolean,
    default: false
  },
  bio: {
    type: String,
    default: '',
    trim: true
  },
  authProvider: {
    type: String,
    enum: ['local', 'google', 'apple'],
    default: 'local'
  },
  googleId: {
    type: String
  },
  appleId: {
    type: String
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user'
  },
  subscription: {
    planId: {
      type: String,
      enum: ['free', 'pro', 'premium'],
      default: 'free'
    },
    status: {
      type: String,
      enum: ['active', 'pending', 'trialing', 'past_due', 'cancelled', 'expired', 'failed', 'chargeback'],
      default: 'active'
    },
    billingCycle: {
      type: String,
      enum: ['monthly', 'yearly', null],
      default: null
    },
    currentPeriodEnd: {
      type: Date,
      default: null
    },
    pendingPlanId: {
      type: String,
      default: null
    }
  },
  planIntent: {
    planId: {
      type: String,
      enum: ['free', 'pro', 'premium', null],
      default: null
    },
    billingCycle: {
      type: String,
      enum: ['monthly', 'yearly', null],
      default: null
    },
    paymentMode: {
      type: String,
      enum: ['one_time', 'recurring', null],
      default: null
    }
  },
  verificationCode: {
    type: String
  },
  verificationExpires: {
    type: Date
  },
  resetPasswordTokenHash: {
    type: String
  },
  resetPasswordExpires: {
    type: Date
  },
  failedLoginAttempts: {
    type: Number,
    default: 0
  },
  lockUntil: {
    type: Date,
    default: null
  },
  settings: {
    theme: {
      type: String,
      enum: ['light', 'dark', 'system'],
      default: 'dark'
    },
    regional: {
      dateFormat: {
        type: String,
        enum: ['DD/MM/YYYY', 'MM/DD/YYYY', 'YYYY-MM-DD'],
        default: 'DD/MM/YYYY'
      },
      timeFormat: {
        type: String,
        enum: ['12h', '24h'],
        default: '12h'
      },
      language: {
        type: String,
        enum: ['en', 'si', 'ta'],
        default: 'en'
      },
      numberFormat: {
        type: String,
        enum: ['standard', 'space', 'compact'],
        default: 'standard'
      }
    },
    notifications: {
      budgetAlerts: { type: Boolean, default: true },
      expenseNotifications: { type: Boolean, default: true },
      incomeNotifications: { type: Boolean, default: true },
      goalNotifications: { type: Boolean, default: true },
      accountNotifications: { type: Boolean, default: true }
    }
  }
}, { timestamps: true }); // timestamps automatically adds createdAt and updatedAt

module.exports = mongoose.model('User', userSchema);
