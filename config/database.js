const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

// Validate required env vars
const required = ['DB_HOST', 'DB_USER', 'DB_PASSWORD', 'DB_NAME'];
const missing = required.filter(key => !process.env[key] || process.env[key].includes('your-'));
if (missing.length) {
  console.warn(
    '\n⚠️  Database config incomplete. Set these in .env:\n   ' +
    missing.join(', ') +
    '\n   Use your Aiven MySQL host, user, password, and database name.\n'
  );
}

const dbConfig = {
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT, 10) || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  connectTimeout: 10000,
};

// Aiven MySQL often requires SSL. Set DB_SSL=1 and optionally DB_CA_PATH to your project's ca.pem
if (process.env.DB_SSL === '1' || process.env.DB_SSL === 'true') {
  const caPath = process.env.DB_CA_PATH || path.join(__dirname, '..', 'ca.pem');
  if (fs.existsSync(caPath)) {
    dbConfig.ssl = {
      ca: fs.readFileSync(caPath),
      rejectUnauthorized: true,
    };
  } else {
    dbConfig.ssl = { rejectUnauthorized: false };
  }
}

// Create connection pool
const pool = mysql.createPool(dbConfig);

// Test connection on startup
pool.getConnection()
  .then(connection => {
    console.log('Database connected successfully');
    connection.release();
  })
  .catch(err => {
    console.error('Database connection error:', err.message);
    console.error('Check: .env has correct DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME');
    console.error('For Aiven: enable SSL and set DB_SSL=1, add ca.pem and set DB_CA_PATH if needed');
  });

module.exports = pool;
