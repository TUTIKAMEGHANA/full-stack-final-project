const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const BookIssue = sequelize.define('BookIssue', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  book_id: { type: DataTypes.INTEGER, allowNull: false },
  student_id: { type: DataTypes.INTEGER, allowNull: false },
  due_date: { type: DataTypes.DATEONLY, allowNull: false },
  returned_at: { type: DataTypes.DATE, allowNull: true },
  fine_amount: { type: DataTypes.DECIMAL(6, 2), defaultValue: 0.00 },
}, {
  tableName: 'book_issues',
  timestamps: true,
  createdAt: 'issued_at',
  updatedAt: false,
});

module.exports = BookIssue;
