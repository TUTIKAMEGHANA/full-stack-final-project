const express = require('express');
const router = express.Router();
const { login, verifyAdminOTP, requestAdminOTP, register } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.post('/login', login);
router.post('/admin/verify-otp', verifyAdminOTP);
router.post('/admin/request-otp', requestAdminOTP);
router.post('/register', protect, authorize('admin'), register);

module.exports = router;
