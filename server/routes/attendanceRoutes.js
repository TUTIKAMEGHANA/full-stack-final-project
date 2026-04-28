const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const { markAttendance, markBulkAttendance, getCourseAttendance, updateAttendance } = require('../controllers/attendanceController');

router.post('/', protect, authorize('admin', 'teacher'), markAttendance);
router.post('/bulk', protect, authorize('admin', 'teacher'), markBulkAttendance);
router.get('/:courseId', protect, authorize('admin', 'teacher'), getCourseAttendance);
router.put('/:id', protect, authorize('admin'), updateAttendance);

module.exports = router;
