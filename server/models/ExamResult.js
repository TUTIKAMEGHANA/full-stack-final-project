const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const ExamResult = sequelize.define('ExamResult', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  exam_id: { type: DataTypes.INTEGER, allowNull: false },
  student_id: { type: DataTypes.INTEGER, allowNull: false },
  marks_obtained: { type: DataTypes.DECIMAL(5, 2) },
  grade: { type: DataTypes.STRING(5) },
  remarks: { type: DataTypes.TEXT },
  published_at: { type: DataTypes.DATE },
}, {
  tableName: 'exam_results',
  timestamps: false,
  indexes: [{ unique: true, fields: ['exam_id', 'student_id'] }],
});

module.exports = ExamResult;
