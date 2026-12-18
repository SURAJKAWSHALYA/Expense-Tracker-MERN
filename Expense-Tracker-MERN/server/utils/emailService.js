const nodemailer = require('nodemailer');

const sendVerificationEmail = async (userEmail, verificationCode) => {
    // Development fallback if email credentials are not set
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
        console.log('\n======================================================');
        console.log(`[MOCK EMAIL SERVICE] To: ${userEmail}`);
        console.log(`[MOCK EMAIL SERVICE] Verification Code: ${verificationCode}`);
        console.log('======================================================\n');
        console.warn('⚠️ WARNING: EMAIL_USER and EMAIL_PASS are not set in .env.');
        console.warn('⚠️ Falling back to console logging instead of sending real email.');
        return; // Exit early, simulate success
    }

    const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS
        }
    });

    try {
        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: userEmail,
            subject: 'CoinKeeper LK - Verify Your Email',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 500px; margin: auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 16px;">
                    <h2 style="color: #4f46e5; text-align: center; margin-bottom: 12px;">Welcome to CoinKeeper LK!</h2>
                    <p style="color: #334155;">Thank you for registering. Please use the following 6-digit code to verify your email address:</p>
                    <div style="text-align: center; margin: 24px 0;">
                        <span style="font-size: 24px; font-weight: bold; background: #eef2ff; color: #312e81; padding: 12px 24px; border-radius: 10px; letter-spacing: 5px;">${verificationCode}</span>
                    </div>
                    <p style="color: #64748b; font-size: 12px; text-align: center;">This code will expire in 10 minutes.</p>
                </div>
            `
        };

        await transporter.sendMail(mailOptions);
        console.log(`Verification email sent to ${userEmail}`);
    } catch (error) {
        console.error("Error sending email:", error);
        throw new Error("Could not send verification email");
    }
};

module.exports = { sendVerificationEmail };
