const mongoose = require('mongoose');

const subscriptionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    planId: {
      type: String,
      enum: ['free', 'pro', 'premium'],
      required: true,
      default: 'free',
    },
    billingCycle: {
      type: String,
      enum: ['monthly', 'yearly'],
      default: 'monthly',
    },
    paymentMode: {
      type: String,
      enum: ['one_time', 'recurring'],
      default: 'one_time',
    },
    provider: {
      type: String,
      enum: ['none', 'payhere'],
      default: 'payhere',
    },
    status: {
      type: String,
      enum: ['pending', 'active', 'cancelled', 'failed', 'chargeback'],
      default: 'pending',
      index: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    currency: {
      type: String,
      default: 'LKR',
    },
    orderId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    payherePaymentId: {
      type: String,
      default: '',
    },
    payhereSubscriptionId: {
      type: String,
      default: '',
    },
    currentPeriodStart: {
      type: Date,
      default: null,
    },
    currentPeriodEnd: {
      type: Date,
      default: null,
    },
    autoRenew: {
      type: Boolean,
      default: false,
    },
    cancelAtPeriodEnd: {
      type: Boolean,
      default: false,
    },
    cancelledAt: {
      type: Date,
      default: null,
    },
    lastStatusCode: {
      type: String,
      default: '',
    },
    events: [
      {
        event: { type: String, required: true },
        statusCode: { type: String, default: '' },
        detail: { type: String, default: '' },
        at: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Subscription', subscriptionSchema);
