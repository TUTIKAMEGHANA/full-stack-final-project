const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const { getBooks, addBook, issueBook, returnBook, getStudentFines } = require('../controllers/libraryController');

router.get('/books', protect, getBooks);
router.post('/books', protect, authorize('admin'), addBook);
router.post('/issue', protect, authorize('admin'), issueBook);
router.put('/return/:issueId', protect, authorize('admin'), returnBook);
router.get('/fines/:studentId', protect, getStudentFines);

module.exports = router;
