const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Book = sequelize.define('Book', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  isbn: { type: DataTypes.STRING(20), unique: true },
  title: { type: DataTypes.STRING(255), allowNull: false },
  author: { type: DataTypes.STRING(255) },
  publisher: { type: DataTypes.STRING(255) },
  category: { type: DataTypes.STRING(100) },
  total_copies: { type: DataTypes.SMALLINT, defaultValue: 1 },
  available_copies: { type: DataTypes.SMALLINT, defaultValue: 1 },
}, {
  tableName: 'books',
  timestamps: false,
});

module.exports = Book;
