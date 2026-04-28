const { Student, Enrollment, Course, Attendance, Exam, ExamResult, BookIssue, Book, User } = require('../models');
const { Op, fn, col, literal } = require('sequelize');
const path = require('path');

// ── GET /api/students/profile ─────────────────────────────────────
exports.getProfile = async (req, res) => {
  try {
    const student = await Student.findOne({
      where: { user_id: req.user.id },
      include: [{ model: User, as: 'user', attributes: ['email', 'role'] }],
    });
    if (!student) return res.status(404).json({ message: 'Student profile not found.' });
    res.json(student);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// ── PUT /api/students/profile ─────────────────────────────────────
exports.updateProfile = async (req, res) => {
  try {
    const student = await Student.findOne({ where: { user_id: req.user.id } });
    if (!student) return res.status(404).json({ message: 'Profile not found.' });

    const allowedFields = ['phone', 'address', 'guardian_name', 'guardian_relation', 'guardian_phone', 'guardian_email'];
    const updates = {};
    allowedFields.forEach(f => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });

    if (req.file) updates.profile_picture = `/uploads/${req.file.filename}`;

    await student.update(updates);
    res.json({ message: 'Profile updated.', student });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// ── GET /api/students/courses ─────────────────────────────────────
exports.getCourses = async (req, res) => {
  try {
    const student = await Student.findOne({ where: { user_id: req.user.id } });
    if (!student) return res.status(404).json({ message: 'Student not found.' });

    const enrollments = await Enrollment.findAll({
      where: { student_id: student.id, status: 'active' },
      include: [{
        model: Course,
        as: 'course',
        include: [{ model: User, as: 'teacher', attributes: ['email'] }],
      }],
    });
    res.json(enrollments);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// ── GET /api/students/attendance ─────────────────────────────────
exports.getAttendance = async (req, res) => {
  try {
    const student = await Student.findOne({ where: { user_id: req.user.id } });
    if (!student) return res.status(404).json({ message: 'Student not found.' });

    const records = await Attendance.findAll({
      where: { student_id: student.id },
      include: [{ model: Course, as: 'course', attributes: ['id', 'code', 'title'] }],
      order: [['session_date', 'DESC']],
    });

    // Compute per-course summary
    const summary = {};
    records.forEach(r => {
      const key = r.course_id;
      if (!summary[key]) {
        summary[key] = { course: r.course, total: 0, present: 0, absent: 0, late: 0, excused: 0 };
      }
      summary[key].total++;
      summary[key][r.status]++;
    });

    res.json({ records, summary: Object.values(summary) });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// ── GET /api/students/exam/results ────────────────────────────────
exports.getExamResults = async (req, res) => {
  try {
    const student = await Student.findOne({ where: { user_id: req.user.id } });
    if (!student) return res.status(404).json({ message: 'Student not found.' });

    const results = await ExamResult.findAll({
      where: { student_id: student.id },
      include: [{
        model: Exam, as: 'exam',
        include: [{ model: Course, as: 'course', attributes: ['id', 'code', 'title'] }],
      }],
    });
    res.json(results);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// ── GET /api/students/library ─────────────────────────────────────
exports.getLibraryIssues = async (req, res) => {
  try {
    const student = await Student.findOne({ where: { user_id: req.user.id } });
    if (!student) return res.status(404).json({ message: 'Student not found.' });

    const issues = await BookIssue.findAll({
      where: { student_id: student.id },
      include: [{ model: Book, as: 'book' }],
      order: [['issued_at', 'DESC']],
    });
    res.json(issues);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// ── POST /api/students/registration ──────────────────────────────
exports.registerCourse = async (req, res) => {
  try {
    const { courseId } = req.body;
    const student = await Student.findOne({ where: { user_id: req.user.id } });
    if (!student) return res.status(404).json({ message: 'Student not found.' });

    const course = await Course.findByPk(courseId);
    if (!course || !course.is_active)
      return res.status(404).json({ message: 'Course not found or inactive.' });

    // Check seats
    const enrolled = await Enrollment.count({ where: { course_id: courseId, status: 'active' } });
    if (enrolled >= course.max_seats)
      return res.status(409).json({ message: 'Course is full.' });

    const [enrollment, created] = await Enrollment.findOrCreate({
      where: { student_id: student.id, course_id: courseId },
      defaults: { status: 'active' },
    });

    if (!created && enrollment.status === 'dropped') {
      await enrollment.update({ status: 'active' });
      return res.json({ message: 'Re-enrolled successfully.', enrollment });
    }
    if (!created) return res.status(409).json({ message: 'Already enrolled in this course.' });

    res.status(201).json({ message: 'Enrolled successfully.', enrollment });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// ── DELETE /api/students/registration/:courseId ───────────────────
exports.dropCourse = async (req, res) => {
  try {
    const { courseId } = req.params;
    const student = await Student.findOne({ where: { user_id: req.user.id } });
    if (!student) return res.status(404).json({ message: 'Student not found.' });

    const enrollment = await Enrollment.findOne({
      where: { student_id: student.id, course_id: courseId, status: 'active' },
    });
    if (!enrollment) return res.status(404).json({ message: 'Enrollment not found.' });

    await enrollment.update({ status: 'dropped' });
    res.json({ message: 'Course dropped successfully.' });
  } catch (err) { res.status(500).json({ message: err.message }); }
};
