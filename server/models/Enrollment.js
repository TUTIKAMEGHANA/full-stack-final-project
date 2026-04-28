const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Enrollment = sequelize.define('Enrollment', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  student_id: { type: DataTypes.INTEGER, allowNull: false },
  course_id: { type: DataTypes.INTEGER, allowNull: false },
  status: { type: DataTypes.ENUM('active', 'dropped', 'completed'), defaultValue: 'active' },
}, {
  tableName: 'enrollments',
  timestamps: true,
  createdAt: 'enrolled_at',
  updatedAt: false,
  indexes: [{ unique: true, fields: ['student_id', 'course_id'] }],
});

module.exports = Enrollment;
