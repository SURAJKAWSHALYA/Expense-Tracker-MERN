const crypto = require('crypto');

function md5Upper(value) {
  return crypto.createHash('md5').update(String(value)).digest('hex').toUpperCase();
}

function appendOrderQueryParam(baseUrl, orderId) {
  const sep = baseUrl.includes('?') ? '&' : '?';
  return `${baseUrl}${sep}order_id=${encodeURIComponent(orderId)}`;
}

function getPayHereConfig() {
  const merchantId = (process.env.PAYHERE_MERCHANT_ID || '').trim();
  const merchantSecret = (process.env.PAYHERE_MERCHANT_SECRET || '').trim();
  const isSandbox = String(process.env.PAYHERE_SANDBOX || 'true').toLowerCase() !== 'false';
  const primaryClientUrl = String(process.env.CLIENT_URL || 'http://localhost:5173')
    .split(',')[0]
    .trim()
    .replace(/\/+$/, '');
  const serverPublicUrl = String(
    process.env.SERVER_PUBLIC_URL ||
      process.env.RENDER_EXTERNAL_URL ||
      `http://localhost:${process.env.PORT || 5000}`
  )
    .trim()
    .replace(/\/+$/, '');

  return {
    provider: 'payhere',
    merchantId,
    merchantSecret,
    isSandbox,
    configured: Boolean(merchantId && merchantSecret),
    checkoutUrl: isSandbox
      ? 'https://sandbox.payhere.lk/pay/checkout'
      : 'https://www.payhere.lk/pay/checkout',
    returnUrl: (process.env.PAYHERE_RETURN_URL || `${primaryClientUrl}/payment/status`).trim(),
    cancelUrl: (process.env.PAYHERE_CANCEL_URL || `${primaryClientUrl}/payment/cancelled`).trim(),
    notifyUrl: (process.env.PAYHERE_NOTIFY_URL || `${serverPublicUrl}/api/billing/payhere-notify`).trim(),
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
 * Verify PayHere IPN / notify_url md5sig cryptographically:
 * UPPER(MD5(merchant_id + order_id + payhere_amount + payhere_currency + status_code + UPPER(MD5(merchant_secret))))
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
    return_url: appendOrderQueryParam(cfg.returnUrl, orderId),
    cancel_url: appendOrderQueryParam(cfg.cancelUrl, orderId),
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
    custom_1: String(user._id),
    custom_2: plan.id,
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

/**
 * Strip sensitive card/signature tokens before saving diagnostic webhook metadata.
 */
function sanitizeNotifyPayload(payload = {}) {
  return {
    order_id: payload.order_id || '',
    payment_id: payload.payment_id || '',
    subscription_id: payload.subscription_id || '',
    payhere_amount: payload.payhere_amount || '',
    payhere_currency: payload.payhere_currency || '',
    status_code: payload.status_code !== undefined ? String(payload.status_code) : '',
    method: payload.method || '',
    message_type: payload.message_type || '',
    status_message: payload.status_message || '',
  };
}

module.exports = {
  getPayHereConfig,
  buildCheckoutHash,
  verifyNotifySignature,
  buildPayHereCheckoutParams,
  sanitizeNotifyPayload,
};
