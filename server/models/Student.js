const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Student = sequelize.define('Student', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  user_id: { type: DataTypes.INTEGER, allowNull: false },
  student_code: { type: DataTypes.STRING(20), allowNull: false, unique: true },
  first_name: { type: DataTypes.STRING(100), allowNull: false },
  last_name: { type: DataTypes.STRING(100), allowNull: false },
  date_of_birth: { type: DataTypes.DATEONLY },
  gender: { type: DataTypes.ENUM('male', 'female', 'other') },
  phone: { type: DataTypes.STRING(20) },
  address: { type: DataTypes.TEXT },
  profile_picture: { type: DataTypes.STRING(500) },
  // Guardian
  guardian_name: { type: DataTypes.STRING(200) },
  guardian_relation: { type: DataTypes.STRING(50) },
  guardian_phone: { type: DataTypes.STRING(20) },
  guardian_email: { type: DataTypes.STRING(255) },
  // Academic History
  previous_institution: { type: DataTypes.STRING(255) },
  previous_qualification: { type: DataTypes.STRING(100) },
  year_of_passing: { type: DataTypes.INTEGER },
  gpa_previous: { type: DataTypes.DECIMAL(4, 2) },
  // Enrollment Meta
  enrollment_year: { type: DataTypes.INTEGER, allowNull: false },
  semester: { type: DataTypes.TINYINT, allowNull: false, defaultValue: 1 },
  department: { type: DataTypes.STRING(100) },
}, {
  tableName: 'students',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: false,
});

module.exports = Student;
