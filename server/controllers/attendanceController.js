const { Attendance, Student, Course } = require('../models');

// ── POST /api/attendance ──────────────────────────────────────────
exports.markAttendance = async (req, res) => {
  try {
    const { student_id, course_id, session_date, status } = req.body;
    const [record, created] = await Attendance.findOrCreate({
      where: { student_id, course_id, session_date },
      defaults: { status, marked_by: req.user.id },
    });
    if (!created) await record.update({ status, marked_by: req.user.id });
    res.status(201).json({ message: created ? 'Attendance marked.' : 'Attendance updated.', record });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// ── POST /api/attendance/bulk ─────────────────────────────────────
exports.markBulkAttendance = async (req, res) => {
  try {
    const { course_id, session_date, records } = req.body;
    // records: [{ student_id, status }]
    const results = await Promise.all(
      records.map(async ({ student_id, status }) => {
        const [record] = await Attendance.upsert({ student_id, course_id, session_date, status, marked_by: req.user.id });
        return record;
      })
    );
    res.json({ message: 'Bulk attendance recorded.', count: results.length });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// ── GET /api/attendance/:courseId ─────────────────────────────────
exports.getCourseAttendance = async (req, res) => {
  try {
    const records = await Attendance.findAll({
      where: { course_id: req.params.courseId },
      include: [{ model: Student, as: 'student', attributes: ['id', 'student_code', 'first_name', 'last_name'] }],
      order: [['session_date', 'DESC']],
    });
    res.json(records);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// ── PUT /api/attendance/:id ───────────────────────────────────────
exports.updateAttendance = async (req, res) => {
  try {
    const record = await Attendance.findByPk(req.params.id);
    if (!record) return res.status(404).json({ message: 'Record not found.' });
    await record.update({ status: req.body.status });
    res.json({ message: 'Attendance updated.', record });
  } catch (err) { res.status(500).json({ message: err.message }); }
};
