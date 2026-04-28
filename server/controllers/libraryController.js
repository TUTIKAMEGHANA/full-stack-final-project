const { Book, BookIssue, Student } = require('../models');
const { Op } = require('sequelize');

// ── GET /api/library/books ────────────────────────────────────────
exports.getBooks = async (req, res) => {
  try {
    const { q } = req.query;
    const where = q ? {
      [Op.or]: [
        { title: { [Op.like]: `%${q}%` } },
        { author: { [Op.like]: `%${q}%` } },
        { isbn: { [Op.like]: `%${q}%` } },
      ],
    } : {};
    const books = await Book.findAll({ where });
    res.json(books);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// ── POST /api/library/books ───────────────────────────────────────
exports.addBook = async (req, res) => {
  try {
    const book = await Book.create(req.body);
    res.status(201).json({ message: 'Book added.', book });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// ── POST /api/library/issue ───────────────────────────────────────
exports.issueBook = async (req, res) => {
  try {
    const { book_id, student_id, due_date } = req.body;
    const book = await Book.findByPk(book_id);
    if (!book || book.available_copies < 1)
      return res.status(409).json({ message: 'Book not available.' });

    const issue = await BookIssue.create({ book_id, student_id, due_date });
    await book.decrement('available_copies');
    res.status(201).json({ message: 'Book issued.', issue });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// ── PUT /api/library/return/:issueId ─────────────────────────────
exports.returnBook = async (req, res) => {
  try {
    const issue = await BookIssue.findByPk(req.params.issueId, { include: [{ model: Book, as: 'book' }] });
    if (!issue) return res.status(404).json({ message: 'Issue record not found.' });
    if (issue.returned_at) return res.status(409).json({ message: 'Book already returned.' });

    const returnDate = new Date();
    const dueDate = new Date(issue.due_date);
    let fine = 0;
    if (returnDate > dueDate) {
      const daysLate = Math.ceil((returnDate - dueDate) / (1000 * 60 * 60 * 24));
      fine = daysLate * 5; // ₹5 per day
    }

    await issue.update({ returned_at: returnDate, fine_amount: fine });
    await issue.book.increment('available_copies');
    res.json({ message: 'Book returned.', fine_amount: fine, issue });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// ── GET /api/library/fines/:studentId ────────────────────────────
exports.getStudentFines = async (req, res) => {
  try {
    const issues = await BookIssue.findAll({
      where: { student_id: req.params.studentId, fine_amount: { [Op.gt]: 0 } },
      include: [{ model: Book, as: 'book', attributes: ['title', 'isbn'] }],
    });
    const totalFine = issues.reduce((sum, i) => sum + parseFloat(i.fine_amount), 0);
    res.json({ issues, totalFine });
  } catch (err) { res.status(500).json({ message: err.message }); }
};
