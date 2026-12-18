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
  verificationCode: {
    type: String
  },
  verificationExpires: {
    type: Date
  }
}, { timestamps: true }); // timestamps automatically adds createdAt and updatedAt

module.exports = mongoose.model('User', userSchema);
