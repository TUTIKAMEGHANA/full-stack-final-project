const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const { getDashboardStats, getAllStudents, getStudentById, createUser, deleteUser } = require('../controllers/adminController');

router.use(protect, authorize('admin'));

router.get('/dashboard/stats', getDashboardStats);
router.get('/students', getAllStudents);
router.get('/students/:id', getStudentById);
router.post('/users', createUser);
router.delete('/users/:id', deleteUser);

module.exports = router;
