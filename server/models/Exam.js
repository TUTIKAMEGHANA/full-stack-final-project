const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Exam = sequelize.define('Exam', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  course_id: { type: DataTypes.INTEGER, allowNull: false },
  title: { type: DataTypes.STRING(255), allowNull: false },
  exam_type: { type: DataTypes.ENUM('midterm', 'final', 'quiz', 'assignment'), allowNull: false },
  exam_date: { type: DataTypes.DATE, allowNull: false },
  total_marks: { type: DataTypes.SMALLINT, allowNull: false, defaultValue: 100 },
  venue: { type: DataTypes.STRING(200) },
}, {
  tableName: 'exams',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: false,
});

module.exports = Exam;
