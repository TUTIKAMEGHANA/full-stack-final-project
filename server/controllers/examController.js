const { Exam, ExamResult, Course, Student } = require('../models');

// ── GET /api/exams ────────────────────────────────────────────────
exports.getAllExams = async (req, res) => {
  try {
    const exams = await Exam.findAll({
      include: [{ model: Course, as: 'course', attributes: ['id', 'code', 'title'] }],
      order: [['exam_date', 'ASC']],
    });
    res.json(exams);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// ── POST /api/exams ───────────────────────────────────────────────
exports.createExam = async (req, res) => {
  try {
    const { course_id, title, exam_type, exam_date, total_marks, venue } = req.body;
    const exam = await Exam.create({ course_id, title, exam_type, exam_date, total_marks, venue });
    res.status(201).json({ message: 'Exam scheduled.', exam });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// ── POST /api/exams/:id/results ───────────────────────────────────
exports.publishResults = async (req, res) => {
  try {
    const { results } = req.body; // [{ student_id, marks_obtained, grade, remarks }]
    const exam = await Exam.findByPk(req.params.id);
    if (!exam) return res.status(404).json({ message: 'Exam not found.' });

    const published = await Promise.all(results.map(async (r) => {
      const [result] = await ExamResult.upsert({
        exam_id: exam.id,
        student_id: r.student_id,
        marks_obtained: r.marks_obtained,
        grade: r.grade,
        remarks: r.remarks,
        published_at: new Date(),
      });
      return result;
    }));
    res.json({ message: `${published.length} result(s) published.` });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// ── GET /api/exams/:id/results ────────────────────────────────────
exports.getExamResults = async (req, res) => {
  try {
    const results = await ExamResult.findAll({
      where: { exam_id: req.params.id },
      include: [{ model: Student, as: 'student', attributes: ['id', 'student_code', 'first_name', 'last_name'] }],
    });
    res.json(results);
  } catch (err) { res.status(500).json({ message: err.message }); }
};
