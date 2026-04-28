const { Course, User, Enrollment, Student } = require('../models');

// ── GET /api/courses ──────────────────────────────────────────────
exports.getAllCourses = async (req, res) => {
  try {
    const courses = await Course.findAll({
      where: { is_active: true },
      include: [{ model: User, as: 'teacher', attributes: ['id', 'email'] }],
    });
    res.json(courses);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// ── POST /api/courses ─────────────────────────────────────────────
exports.createCourse = async (req, res) => {
  try {
    const { code, title, description, credits, department, teacher_id, max_seats, semester } = req.body;
    const existing = await Course.findOne({ where: { code } });
    if (existing) return res.status(409).json({ message: 'Course code already exists.' });

    const course = await Course.create({ code, title, description, credits, department, teacher_id, max_seats, semester });
    res.status(201).json({ message: 'Course created.', course });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// ── PUT /api/courses/:id ──────────────────────────────────────────
exports.updateCourse = async (req, res) => {
  try {
    const course = await Course.findByPk(req.params.id);
    if (!course) return res.status(404).json({ message: 'Course not found.' });
    await course.update(req.body);
    res.json({ message: 'Course updated.', course });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// ── DELETE /api/courses/:id ───────────────────────────────────────
exports.deleteCourse = async (req, res) => {
  try {
    const course = await Course.findByPk(req.params.id);
    if (!course) return res.status(404).json({ message: 'Course not found.' });
    await course.update({ is_active: false });
    res.json({ message: 'Course deactivated.' });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// ── GET /api/courses/:id/students ────────────────────────────────
exports.getCourseStudents = async (req, res) => {
  try {
    const course = await Course.findByPk(req.params.id, {
      include: [{ model: Student, as: 'students', include: [{ model: User, as: 'user', attributes: ['email'] }] }],
    });
    if (!course) return res.status(404).json({ message: 'Course not found.' });
    res.json(course.students);
  } catch (err) { res.status(500).json({ message: err.message }); }
};
