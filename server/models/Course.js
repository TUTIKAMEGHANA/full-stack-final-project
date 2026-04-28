const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Course = sequelize.define('Course', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  code: { type: DataTypes.STRING(20), allowNull: false, unique: true },
  title: { type: DataTypes.STRING(255), allowNull: false },
  description: { type: DataTypes.TEXT },
  credits: { type: DataTypes.TINYINT, allowNull: false, defaultValue: 3 },
  department: { type: DataTypes.STRING(100) },
  teacher_id: { type: DataTypes.INTEGER },
  max_seats: { type: DataTypes.SMALLINT, defaultValue: 60 },
  semester: { type: DataTypes.TINYINT },
  is_active: { type: DataTypes.BOOLEAN, defaultValue: true },
  syllabus: { type: DataTypes.TEXT },
}, {
  tableName: 'courses',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: false,
});

module.exports = Course;
