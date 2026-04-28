const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const { getAllExams, createExam, publishResults, getExamResults } = require('../controllers/examController');

router.get('/', protect, getAllExams);
router.post('/', protect, authorize('admin'), createExam);
router.post('/:id/results', protect, authorize('admin', 'teacher'), publishResults);
router.get('/:id/results', protect, authorize('admin'), getExamResults);

module.exports = router;
