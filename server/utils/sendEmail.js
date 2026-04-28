const transporter = require('../config/mailer');

const sendOTPEmail = async ({ to, otp, adminName = 'Admin' }) => {
  const mailOptions = {
    from: `"Academic ERP System" <${process.env.SMTP_USER}>`,
    to,
    subject: '🔐 Your Admin Login OTP - Academic ERP',
    html: `
      <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 500px; margin: auto; background: #0f0f1a; color: #e2e8f0; border-radius: 16px; overflow: hidden;">
        <div style="background: linear-gradient(135deg, #667eea, #764ba2); padding: 32px; text-align: center;">
          <h1 style="margin: 0; font-size: 24px; color: #fff;">🎓 Academic ERP</h1>
          <p style="margin: 8px 0 0; color: rgba(255,255,255,0.8);">Admin Login Verification</p>
        </div>
        <div style="padding: 32px;">
          <p>Hello <strong>${adminName}</strong>,</p>
          <p>Your One-Time Password for admin login is:</p>
          <div style="background: rgba(102,126,234,0.1); border: 2px solid #667eea; border-radius: 12px; padding: 24px; text-align: center; margin: 24px 0;">
            <span style="font-size: 40px; font-weight: 900; letter-spacing: 12px; color: #00d4ff;">${otp}</span>
          </div>
          <p style="color: #94a3b8; font-size: 14px;">⏱️ This OTP expires in <strong>10 minutes</strong>.</p>
          <p style="color: #94a3b8; font-size: 14px;">If you did not request this, please ignore this email.</p>
        </div>
        <div style="padding: 16px 32px; background: rgba(255,255,255,0.03); text-align: center; color: #475569; font-size: 12px;">
          Academic ERP System &mdash; Secure Admin Access
        </div>
      </div>
    `,
  };

  await transporter.sendMail(mailOptions);
};

module.exports = { sendOTPEmail };
