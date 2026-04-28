const crypto = require('crypto');

/**
 * Generates a cryptographically secure 6-digit OTP string.
 */
const generateOTP = () => {
  return crypto.randomInt(100000, 999999).toString();
};

/**
 * Returns a Date object N minutes from now.
 */
const otpExpiry = (minutes = 10) => {
  return new Date(Date.now() + minutes * 60 * 1000);
};

module.exports = { generateOTP, otpExpiry };
