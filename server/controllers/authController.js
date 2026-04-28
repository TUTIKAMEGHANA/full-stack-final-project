const bcrypt = require('bcryptjs');
const { Op } = require('sequelize');
const { User, Student, OTP } = require('../models');
const { generateAccessToken, generateRefreshToken } = require('../utils/generateToken');
const { generateOTP, otpExpiry } = require('../utils/generateOTP');
const { sendOTPEmail } = require('../utils/sendEmail');

// ── POST /api/auth/login ──────────────────────────────────────────
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ message: 'Email and password are required.' });

    const user = await User.findOne({ where: { email } });
    if (!user || !user.is_active)
      return res.status(401).json({ message: 'Invalid credentials.' });

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch)
      return res.status(401).json({ message: 'Invalid credentials.' });

    // Admin requires OTP step — return partial response
    if (user.role === 'admin') {
      // Trigger OTP send immediately
      const otp = generateOTP();
      await OTP.destroy({ where: { user_id: user.id, purpose: 'admin_login', is_used: false } });
      await OTP.create({
        user_id: user.id,
        otp_code: otp,
        purpose: 'admin_login',
        expires_at: otpExpiry(10),
      });

      try {
        await sendOTPEmail({ to: user.email, otp, adminName: 'Admin' });
      } catch (emailErr) {
        console.error('Email send failed:', emailErr.message);
      }

      return res.status(200).json({
        otpRequired: true,
        userId: user.id,
        message: 'OTP sent to your registered email. Please verify.',
      });
    }

    // Student / Teacher — issue token directly
    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    // Load student profile if student
    let profile = null;
    if (user.role === 'student') {
      profile = await Student.findOne({ where: { user_id: user.id } });
    }

    res.json({
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        name: profile ? `${profile.first_name} ${profile.last_name}` : user.email,
        studentCode: profile?.student_code,
        department: profile?.department,
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ── POST /api/auth/admin/verify-otp ──────────────────────────────
exports.verifyAdminOTP = async (req, res) => {
  try {
    const { userId, otp } = req.body;
    if (!userId || !otp)
      return res.status(400).json({ message: 'userId and otp are required.' });

    const otpRecord = await OTP.findOne({
      where: {
        user_id: userId,
        otp_code: otp,
        purpose: 'admin_login',
        is_used: false,
        expires_at: { [Op.gt]: new Date() },
      },
    });

    if (!otpRecord)
      return res.status(400).json({ message: 'Invalid or expired OTP.' });

    await otpRecord.update({ is_used: true });

    const user = await User.findByPk(userId);
    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    res.json({
      accessToken,
      refreshToken,
      user: { id: user.id, email: user.email, role: user.role, name: 'Administrator' },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ── POST /api/auth/admin/request-otp ─────────────────────────────
exports.requestAdminOTP = async (req, res) => {
  try {
    const { userId } = req.body;
    const user = await User.findByPk(userId);
    if (!user || user.role !== 'admin')
      return res.status(404).json({ message: 'Admin user not found.' });

    const otp = generateOTP();
    await OTP.destroy({ where: { user_id: user.id, purpose: 'admin_login', is_used: false } });
    await OTP.create({
      user_id: user.id, otp_code: otp, purpose: 'admin_login', expires_at: otpExpiry(10),
    });
    await sendOTPEmail({ to: user.email, otp });

    res.json({ message: 'OTP resent successfully.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ── POST /api/auth/register (internal use by admin) ───────────────
exports.register = async (req, res) => {
  try {
    const { email, password, role = 'student' } = req.body;
    const existing = await User.findOne({ where: { email } });
    if (existing) return res.status(409).json({ message: 'Email already in use.' });

    const password_hash = await bcrypt.hash(password, 12);
    const user = await User.create({ email, password_hash, role });

    res.status(201).json({ message: 'User created.', userId: user.id });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
