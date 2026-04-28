const bcrypt = require('bcryptjs');
const { User, Student, Course, Enrollment, Attendance, Exam, ExamResult } = require('../models');
const { Op } = require('sequelize');

// ── GET /api/admin/dashboard/stats ────────────────────────────────
exports.getDashboardStats = async (req, res) => {
  try {
    const [totalStudents, totalCourses, totalEnrollments, totalExams] = await Promise.all([
      Student.count(),
      Course.count({ where: { is_active: true } }),
      Enrollment.count({ where: { status: 'active' } }),
      Exam.count(),
    ]);

    const presentCount = await Attendance.count({ where: { status: 'present' } });
    const totalAttendance = await Attendance.count();
    const attendanceRate = totalAttendance > 0 ? ((presentCount / totalAttendance) * 100).toFixed(1) : 0;

    res.json({ totalStudents, totalCourses, totalEnrollments, totalExams, attendanceRate });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// ── GET /api/admin/students ───────────────────────────────────────
exports.getAllStudents = async (req, res) => {
  try {
    const { page = 1, limit = 20, q, department } = req.query;
    const offset = (page - 1) * limit;

    const where = {};
    if (department) where.department = department;
    if (q) {
      where[Op.or] = [
        { first_name: { [Op.like]: `%${q}%` } },
        { last_name: { [Op.like]: `%${q}%` } },
        { student_code: { [Op.like]: `%${q}%` } },
      ];
    }

    const { count, rows } = await Student.findAndCountAll({
      where,
      include: [{ model: User, as: 'user', attributes: ['email', 'is_active'] }],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['first_name', 'ASC']],
    });

    res.json({ total: count, page: parseInt(page), students: rows });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// ── GET /api/admin/students/:id ───────────────────────────────────
exports.getStudentById = async (req, res) => {
  try {
    const student = await Student.findByPk(req.params.id, {
      include: [{ model: User, as: 'user', attributes: ['email', 'role', 'is_active'] }],
    });
    if (!student) return res.status(404).json({ message: 'Student not found.' });
    res.json(student);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// ── POST /api/admin/users ─────────────────────────────────────────
exports.createUser = async (req, res) => {
  try {
    const { email, password, role = 'student', studentData } = req.body;
    const existing = await User.findOne({ where: { email } });
    if (existing) return res.status(409).json({ message: 'Email already in use.' });

    const password_hash = await bcrypt.hash(password, 12);
    const user = await User.create({ email, password_hash, role });

    let student = null;
    if (role === 'student' && studentData) {
      student = await Student.create({ user_id: user.id, ...studentData });
    }

    res.status(201).json({ message: 'User created.', user: { id: user.id, email, role }, student });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// ── DELETE /api/admin/users/:id ───────────────────────────────────
exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found.' });
    await user.update({ is_active: false });
    res.json({ message: 'User deactivated.' });
  } catch (err) { res.status(500).json({ message: err.message }); }
};
