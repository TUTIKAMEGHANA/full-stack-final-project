/**
 * Database Setup Script — Creates academic_erp database and tables
 * Run: node setup-db.js
 */
require('dotenv').config();
const mysql = require('mysql2/promise');
const { sequelize } = require('./models');

async function setupDatabase() {
  try {
    console.log('🔧 Setting up database...\n');

    // ── Step 1: Create Database ──────────────────────────────────
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASS || '',
    });

    const dbName = process.env.DB_NAME || 'academic_erp';
    console.log(`📦 Creating database: ${dbName}`);
    await connection.execute(`CREATE DATABASE IF NOT EXISTS \`${dbName}\``);
    console.log(`✅ Database created/verified\n`);
    await connection.end();

    // ── Step 2: Sync Models ──────────────────────────────────────
    console.log('🔄 Syncing models...');
    await sequelize.sync({ force: false, alter: false });
    console.log('✅ Models synced\n');

    // ── Step 3: Close connection ─────────────────────────────────
    console.log('✨ Database setup complete!');
    await sequelize.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Setup failed:', error.message);
    process.exit(1);
  }
}

setupDatabase();
