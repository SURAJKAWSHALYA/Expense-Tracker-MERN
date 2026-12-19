const crypto = require('crypto');

function md5Upper(value) {
  return crypto.createHash('md5').update(String(value)).digest('hex').toUpperCase();
}

function getPayHereConfig() {
  const merchantId = (process.env.PAYHERE_MERCHANT_ID || '').trim();
  const merchantSecret = (process.env.PAYHERE_MERCHANT_SECRET || '').trim();
  const isSandbox = String(process.env.PAYHERE_SANDBOX || 'true').toLowerCase() !== 'false';
  const clientUrl = (process.env.CLIENT_URL || 'http://localhost:5173').replace(/\/$/, '');
  const serverPublicUrl = (process.env.SERVER_PUBLIC_URL || `http://localhost:${process.env.PORT || 5001}`).replace(/\/$/, '');

  return {
    provider: 'payhere',
    merchantId,
    merchantSecret,
    isSandbox,
    configured: Boolean(merchantId && merchantSecret),
    checkoutUrl: isSandbox
      ? 'https://sandbox.payhere.lk/pay/checkout'
      : 'https://www.payhere.lk/pay/checkout',
    returnUrl: process.env.PAYHERE_RETURN_URL || `${clientUrl}/pricing?payment=return`,
    cancelUrl: process.env.PAYHERE_CANCEL_URL || `${clientUrl}/pricing?payment=cancelled`,
    notifyUrl: process.env.PAYHERE_NOTIFY_URL || `${serverPublicUrl}/api/billing/payhere-notify`,
  };
}

/**
 * Compute PayHere Checkout hash:
 * UPPER(MD5(merchant_id + order_id + amountFormatted + currency + UPPER(MD5(merchant_secret))))
 */
function buildCheckoutHash({ merchantId, merchantSecret, orderId, amount, currency }) {
  const amountFormatted = Number(amount).toFixed(2);
  const hashedSecret = md5Upper(merchantSecret);
  return md5Upper(`${merchantId}${orderId}${amountFormatted}${currency}${hashedSecret}`);
}

/**
 * Verify PayHere IPN / notify_url md5sig cryptographically.
 */
function verifyNotifySignature(payload = {}) {
  const { merchantSecret, merchantId } = getPayHereConfig();
  if (!merchantSecret || !merchantId) return false;

  const {
    merchant_id,
    order_id,
    payhere_amount,
    payhere_currency,
    status_code,
    md5sig,
  } = payload;

  if (!merchant_id || !order_id || !payhere_amount || !payhere_currency || status_code === undefined || !md5sig) {
    return false;
  }

  if (String(merchant_id) !== String(merchantId)) {
    return false;
  }

  const localSig = md5Upper(
    `${merchant_id}${order_id}${payhere_amount}${payhere_currency}${status_code}${md5Upper(merchantSecret)}`
  );
  return localSig === String(md5sig).toUpperCase();
}

function buildPayHereCheckoutParams({ user, plan, billingCycle, paymentMode, orderId, amount }) {
  const cfg = getPayHereConfig();
  const names = String(user.fullName || 'CoinKeeper User').trim().split(/\s+/);
  const firstName = names[0] || 'CoinKeeper';
  const lastName = names.slice(1).join(' ') || 'User';

  const baseParams = {
    merchant_id: cfg.merchantId,
    return_url: cfg.returnUrl,
    cancel_url: cfg.cancelUrl,
    notify_url: cfg.notifyUrl,
    order_id: orderId,
    items: `CoinKeeper LK ${plan.name} (${billingCycle})`,
    currency: plan.pricing.currency,
    amount: Number(amount).toFixed(2),
    first_name: firstName,
    last_name: lastName,
    email: user.email,
    phone: user.phone || '0770000000',
    address: user.location || 'Colombo',
    city: user.location || 'Colombo',
    country: 'Sri Lanka',
    hash: buildCheckoutHash({
      merchantId: cfg.merchantId,
      merchantSecret: cfg.merchantSecret,
      orderId,
      amount,
      currency: plan.pricing.currency,
    }),
  };

  if (paymentMode === 'recurring') {
    baseParams.recurrence = billingCycle === 'yearly' ? '1 Year' : '1 Month';
    baseParams.duration = 'Forever';
  }

  return {
    checkoutUrl: cfg.checkoutUrl,
    sandbox: cfg.isSandbox,
    params: baseParams,
  };
}

module.exports = {
  getPayHereConfig,
  buildCheckoutHash,
  verifyNotifySignature,
  buildPayHereCheckoutParams,
};
