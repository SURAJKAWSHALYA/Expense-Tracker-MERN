const mongoose = require('mongoose');

const legalConsentSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    termsVersion: {
      type: String,
      required: true,
      trim: true,
    },
    privacyVersion: {
      type: String,
      required: true,
      trim: true,
    },
    termsAccepted: {
      type: Boolean,
      required: true,
    },
    privacyAccepted: {
      type: Boolean,
      required: true,
    },
    acceptedAt: {
      type: Date,
      default: Date.now,
    },
    ipAddress: {
      type: String,
      default: '',
      trim: true,
    },
    userAgent: {
      type: String,
      default: '',
      trim: true,
    },
    source: {
      type: String,
      enum: ['register', 'google', 'apple', 'upgrade'],
      default: 'register',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('LegalConsent', legalConsentSchema);
