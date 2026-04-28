const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const {
  getProfile, updateProfile, getCourses, getAttendance,
  getExamResults, getLibraryIssues, registerCourse, dropCourse,
} = require('../controllers/studentController');

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`),
});
const upload = multer({
  storage,
  limits: { fileSize: parseInt(process.env.MAX_FILE_SIZE) || 2097152 },
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png/;
    if (allowed.test(path.extname(file.originalname).toLowerCase())) cb(null, true);
    else cb(new Error('Only JPEG/PNG images allowed'));
  },
});

router.use(protect, authorize('student'));

router.get('/profile', getProfile);
router.put('/profile', upload.single('profile_picture'), updateProfile);
router.get('/courses', getCourses);
router.get('/attendance', getAttendance);
router.get('/exam/results', getExamResults);
router.get('/library', getLibraryIssues);
router.post('/registration', registerCourse);
router.delete('/registration/:courseId', dropCourse);

module.exports = router;
