const nodemailer = require('nodemailer');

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

const sendVerificationEmail = async (userEmail, verificationCode) => {
  const { user, pass } = getEmailCredentials();
  // Development fallback if email credentials are not set
  if (!user || !pass) {
    console.log('\n======================================================');
    console.log(`[MOCK EMAIL SERVICE] Verification email triggered for: ${userEmail}`);
    console.log('======================================================\n');
    console.warn('WARNING: EMAIL_USER and EMAIL_PASS are not set in .env.');
    return { delivered: false, mocked: true };
  }

  const transporter = createTransporter();

  try {
    const mailOptions = {
      from: user,
      to: userEmail,
      subject: 'CoinKeeper LK - Verify Your Email',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 500px; margin: auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 16px;">
          <h2 style="color: #6D4AFF; text-align: center; margin-bottom: 12px;">Welcome to CoinKeeper LK!</h2>
          <p style="color: #334155;">Thank you for registering. Please use the following 6-digit code to verify your email address:</p>
          <div style="text-align: center; margin: 24px 0;">
            <span style="font-size: 24px; font-weight: bold; background: #f0ebff; color: #171326; padding: 12px 24px; border-radius: 10px; letter-spacing: 5px;">${verificationCode}</span>
          </div>
          <p style="color: #64748b; font-size: 12px; text-align: center;">This code will expire in 10 minutes.</p>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);
    return { delivered: true, mocked: false };
  } catch (error) {
    console.error('Error sending verification email:', error.message);
    throw buildEmailDeliveryError(error, 'Could not send verification email.');
  }
};

const sendPasswordResetEmail = async (userEmail, resetUrl) => {
  const { user, pass } = getEmailCredentials();
  // Do NOT log reset tokens or full reset URLs in application logs
  if (!user || !pass) {
    console.warn('WARNING: EMAIL_USER and EMAIL_PASS are not configured; password reset email skipped.');
    return { delivered: false, mocked: true };
  }

  const transporter = createTransporter();

  try {
    const mailOptions = {
      from: user,
      to: userEmail,
      subject: 'CoinKeeper LK - Reset Your Password',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 520px; margin: auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 16px;">
          <h2 style="color: #6D4AFF; text-align: center; margin-bottom: 12px;">Password Reset Request</h2>
          <p style="color: #334155;">We received a request to reset the password for your CoinKeeper LK account. Click the button below within 15 minutes to choose a new password:</p>
          <div style="text-align: center; margin: 24px 0;">
            <a href="${resetUrl}" style="display: inline-block; background: #6D4AFF; color: #ffffff; text-decoration: none; font-weight: bold; padding: 12px 26px; border-radius: 10px;">
              Reset Password
            </a>
          </div>
          <p style="color: #64748b; font-size: 12px;">If you did not request a password reset, you can safely ignore this email. This link can only be used once and expires in 15 minutes.</p>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);
    return { delivered: true, mocked: false };
  } catch (error) {
    console.error('Error sending password reset email:', error.message);
    throw buildEmailDeliveryError(error, 'Could not send password reset email.');
  }
};

module.exports = { sendVerificationEmail, sendPasswordResetEmail };
