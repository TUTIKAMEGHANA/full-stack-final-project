const sequelize = require('../config/db');
const User = require('./User');
const Student = require('./Student');
const Course = require('./Course');
const Enrollment = require('./Enrollment');
const Attendance = require('./Attendance');
const Exam = require('./Exam');
const ExamResult = require('./ExamResult');
const Book = require('./Book');
const BookIssue = require('./BookIssue');
const OTP = require('./OTP');

// ── Associations ─────────────────────────────────────────────────

// User → Student (1:1)
User.hasOne(Student, { foreignKey: 'user_id', as: 'studentProfile' });
Student.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// User → OTP (1:Many)
User.hasMany(OTP, { foreignKey: 'user_id', as: 'otps' });
OTP.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// Course → Teacher (User)
User.hasMany(Course, { foreignKey: 'teacher_id', as: 'teachingCourses' });
Course.belongsTo(User, { foreignKey: 'teacher_id', as: 'teacher' });

// Student <-> Course via Enrollment
Student.belongsToMany(Course, { through: Enrollment, foreignKey: 'student_id', as: 'courses' });
Course.belongsToMany(Student, { through: Enrollment, foreignKey: 'course_id', as: 'students' });
Enrollment.belongsTo(Student, { foreignKey: 'student_id', as: 'student' });
Enrollment.belongsTo(Course, { foreignKey: 'course_id', as: 'course' });

// Attendance
Student.hasMany(Attendance, { foreignKey: 'student_id', as: 'attendances' });
Attendance.belongsTo(Student, { foreignKey: 'student_id', as: 'student' });
Course.hasMany(Attendance, { foreignKey: 'course_id', as: 'attendances' });
Attendance.belongsTo(Course, { foreignKey: 'course_id', as: 'course' });

// Exams
Course.hasMany(Exam, { foreignKey: 'course_id', as: 'exams' });
Exam.belongsTo(Course, { foreignKey: 'course_id', as: 'course' });

// ExamResults
Exam.hasMany(ExamResult, { foreignKey: 'exam_id', as: 'results' });
ExamResult.belongsTo(Exam, { foreignKey: 'exam_id', as: 'exam' });
Student.hasMany(ExamResult, { foreignKey: 'student_id', as: 'examResults' });
ExamResult.belongsTo(Student, { foreignKey: 'student_id', as: 'student' });

// BookIssue
Book.hasMany(BookIssue, { foreignKey: 'book_id', as: 'issues' });
BookIssue.belongsTo(Book, { foreignKey: 'book_id', as: 'book' });
Student.hasMany(BookIssue, { foreignKey: 'student_id', as: 'bookIssues' });
BookIssue.belongsTo(Student, { foreignKey: 'student_id', as: 'student' });

module.exports = {
  sequelize,
  User,
  Student,
  Course,
  Enrollment,
  Attendance,
  Exam,
  ExamResult,
  Book,
  BookIssue,
  OTP,
};
