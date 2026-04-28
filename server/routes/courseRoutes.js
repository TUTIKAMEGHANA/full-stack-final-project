const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const { getAllCourses, createCourse, updateCourse, deleteCourse, getCourseStudents } = require('../controllers/courseController');

router.get('/', protect, getAllCourses);
router.post('/', protect, authorize('admin'), createCourse);
router.put('/:id', protect, authorize('admin'), updateCourse);
router.delete('/:id', protect, authorize('admin'), deleteCourse);
router.get('/:id/students', protect, authorize('admin', 'teacher'), getCourseStudents);

module.exports = router;
