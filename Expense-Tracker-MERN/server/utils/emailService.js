const nodemailer = require('nodemailer');
const { SUPPORT_EMAIL } = require('../config/plans');

function getEmailCredentials() {
  const user = String(process.env.EMAIL_USER || '').trim();
  const pass = String(process.env.EMAIL_PASS || '').replace(/\s+/g, '');
  return { user, pass };
}

function createTransporter() {
  const { user, pass } = getEmailCredentials();
  return nodemailer.createTransport({
    service: 'gmail',
    auth: { user, pass },
  });
}

function buildEmailDeliveryError(error, fallbackMessage) {
  const isAuthError = error?.code === 'EAUTH' || error?.responseCode === 535;
  const err = new Error(
    isAuthError
      ? 'Email server authentication failed (SMTP 535). Please verify EMAIL_USER and a valid Gmail App Password in server/.env.'
      : fallbackMessage
  );
  err.code = isAuthError ? 'EMAIL_AUTH_FAILED' : 'EMAIL_SEND_FAILED';
  return err;
}

/**
 * Shared CoinKeeper LK HTML email sender (never includes passwords, secrets, or card numbers).
 */
async function sendBrandedEmail({ to, subject, heading, bodyHtml, footerNote = '', strict = false }) {
  const { user, pass } = getEmailCredentials();
  if (!user || !pass) {
    if (strict) {
      console.warn(`WARNING: EMAIL_USER and EMAIL_PASS are not set; skipped ${subject} for ${to}`);
    }
    return { delivered: false, mocked: true };
  }

  const transporter = createTransporter();
  try {
    await transporter.sendMail({
      from: user,
      to,
      subject,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 540px; margin: auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 16px; background: #ffffff;">
          <h2 style="color: #6D4AFF; text-align: center; margin-bottom: 14px;">${heading}</h2>
          <div style="color: #334155; font-size: 14px; line-height: 1.65;">
            ${bodyHtml}
          </div>
          ${footerNote ? `<p style="color: #64748b; font-size: 12px; margin-top: 16px;">${footerNote}</p>` : ''}
          <hr style="border: none; border-top: 1px solid #e8e5f0; margin: 20px 0;" />
          <p style="color: #9691a3; font-size: 11px; text-align: center; margin: 0;">
            CoinKeeper LK · Need help? Contact ${SUPPORT_EMAIL}
          </p>
        </div>
      `,
    });
    return { delivered: true, mocked: false };
  } catch (error) {
    console.error(`Error sending email (${subject}):`, error.message);
    if (strict) {
      throw buildEmailDeliveryError(error, `Could not send email: ${subject}`);
    }
    return { delivered: false, mocked: false, error: error.message };
  }
}

const sendVerificationEmail = async (userEmail, verificationCode) => {
  return sendBrandedEmail({
    to: userEmail,
    subject: 'CoinKeeper LK - Verify Your Email',
    heading: 'Welcome to CoinKeeper LK!',
    bodyHtml: `
      <p>Thank you for registering. Please use the following 6-digit code to verify your email address:</p>
      <div style="text-align: center; margin: 24px 0;">
        <span style="font-size: 24px; font-weight: bold; background: #f0ebff; color: #171326; padding: 12px 24px; border-radius: 10px; letter-spacing: 5px;">${verificationCode}</span>
      </div>
    `,
    footerNote: 'This code will expire in 10 minutes. Never share this code with anyone.',
    strict: true,
  });
};

const sendPasswordResetEmail = async (userEmail, resetUrl) => {
  // Do NOT log reset tokens or full reset URLs in application logs
  return sendBrandedEmail({
    to: userEmail,
    subject: 'CoinKeeper LK - Reset Your Password',
    heading: 'Password Reset Request',
    bodyHtml: `
      <p>We received a request to reset the password for your CoinKeeper LK account. Click the button below within 15 minutes to choose a new password:</p>
      <div style="text-align: center; margin: 24px 0;">
        <a href="${resetUrl}" style="display: inline-block; background: #6D4AFF; color: #ffffff; text-decoration: none; font-weight: bold; padding: 12px 26px; border-radius: 10px;">
          Reset Password
        </a>
      </div>
    `,
    footerNote: 'If you did not request a password reset, you can safely ignore this email. This link works once and expires in 15 minutes.',
    strict: true,
  });
};

const sendWelcomeEmail = async (userEmail, fullName) => {
  return sendBrandedEmail({
    to: userEmail,
    subject: 'Welcome to CoinKeeper LK',
    heading: `Welcome, ${fullName || 'there'}!`,
    bodyHtml: `
      <p>Your CoinKeeper LK account has been created. Once your email verification is complete, you can track expenses, budgets, savings goals, and analytics in Sri Lankan Rupees (LKR) or your preferred currency.</p>
    `,
    footerNote: 'You can review your accepted Legal Terms and Privacy Policy anytime inside Billing & Account settings.',
  });
};

const sendPaymentSuccessEmail = async (userEmail, { planName, amount, currency, orderId, billingCycle, periodEnd }) => {
  const formattedEnd = periodEnd ? new Date(periodEnd).toDateString() : 'N/A';
  return sendBrandedEmail({
    to: userEmail,
    subject: `CoinKeeper LK - Payment Receipt (${orderId})`,
    heading: 'Payment Confirmed',
    bodyHtml: `
      <p>Your PayHere payment has been verified and recorded.</p>
      <ul>
        <li><strong>Plan:</strong> ${planName} (${billingCycle})</li>
        <li><strong>Amount:</strong> ${currency} ${Number(amount || 0).toLocaleString()}</li>
        <li><strong>Order ID:</strong> ${orderId}</li>
        <li><strong>Access Valid Until:</strong> ${formattedEnd}</li>
      </ul>
    `,
    footerNote: 'No card details or payment credentials are stored by CoinKeeper LK.',
  });
};

const sendPaymentFailedEmail = async (userEmail, { planName, amount, currency, orderId, reason }) => {
  return sendBrandedEmail({
    to: userEmail,
    subject: `CoinKeeper LK - Payment Not Completed (${orderId})`,
    heading: 'Payment Unsuccessful',
    bodyHtml: `
      <p>We could not complete your payment for the <strong>${planName}</strong> plan.</p>
      <ul>
        <li><strong>Order ID:</strong> ${orderId}</li>
        <li><strong>Amount:</strong> ${currency} ${Number(amount || 0).toLocaleString()}</li>
        <li><strong>Details:</strong> ${reason || 'Payment declined or failed at gateway'}</li>
      </ul>
      <p>Your existing financial data remains safe and unchanged. You can retry checkout anytime from the Billing page.</p>
    `,
  });
};

const sendSubscriptionActivatedEmail = async (userEmail, { planName, billingCycle, periodEnd }) => {
  const formattedEnd = periodEnd ? new Date(periodEnd).toDateString() : 'N/A';
  return sendBrandedEmail({
    to: userEmail,
    subject: `CoinKeeper LK - ${planName} Plan Activated`,
    heading: `${planName} Plan Active`,
    bodyHtml: `
      <p>Your <strong>${planName}</strong> subscription (${billingCycle}) is now active.</p>
      <p><strong>Current billing period ends:</strong> ${formattedEnd}</p>
    `,
  });
};

const sendSubscriptionRenewedEmail = async (userEmail, { planName, amount, currency, orderId, periodEnd }) => {
  const formattedEnd = periodEnd ? new Date(periodEnd).toDateString() : 'N/A';
  return sendBrandedEmail({
    to: userEmail,
    subject: `CoinKeeper LK - ${planName} Subscription Renewed`,
    heading: 'Subscription Renewed',
    bodyHtml: `
      <p>Your recurring renewal for <strong>${planName}</strong> was verified.</p>
      <ul>
        <li><strong>Order ID:</strong> ${orderId}</li>
        <li><strong>Amount:</strong> ${currency} ${Number(amount || 0).toLocaleString()}</li>
        <li><strong>Next Period End:</strong> ${formattedEnd}</li>
      </ul>
    `,
  });
};

const sendSubscriptionCancelledEmail = async (userEmail, { planName, periodEnd }) => {
  const formattedEnd = periodEnd ? new Date(periodEnd).toDateString() : 'immediately';
  return sendBrandedEmail({
    to: userEmail,
    subject: 'CoinKeeper LK - Subscription Auto-Renewal Cancelled',
    heading: 'Subscription Cancelled',
    bodyHtml: `
      <p>Auto-renewal for your <strong>${planName}</strong> plan has been disabled as requested.</p>
      <p>Paid features remain active through <strong>${formattedEnd}</strong> (for settled cycles), and all your financial records will remain intact.</p>
    `,
  });
};

const sendSubscriptionExpiringEmail = async (userEmail, { planName, periodEnd }) => {
  const formattedEnd = periodEnd ? new Date(periodEnd).toDateString() : 'soon';
  return sendBrandedEmail({
    to: userEmail,
    subject: `CoinKeeper LK - Your ${planName} Plan Expires Soon`,
    heading: 'Subscription Renewal Reminder',
    bodyHtml: `
      <p>Your <strong>${planName}</strong> billing period ends on <strong>${formattedEnd}</strong>.</p>
      <p>Visit your Billing page to renew if you want uninterrupted access to Pro/Premium features. Your existing transactions and budgets are never deleted.</p>
    `,
  });
};

module.exports = {
  sendVerificationEmail,
  sendPasswordResetEmail,
  sendWelcomeEmail,
  sendPaymentSuccessEmail,
  sendPaymentFailedEmail,
  sendSubscriptionActivatedEmail,
  sendSubscriptionRenewedEmail,
  sendSubscriptionCancelledEmail,
  sendSubscriptionExpiringEmail,
};
