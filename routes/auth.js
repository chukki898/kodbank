const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/database');

// Registration endpoint
router.post('/register', async (req, res) => {
  try {
    const { uid, username, password, email, phone, role } = req.body;

    // Validation
    if (!uid || !username || !password || !email || !phone) {
      return res.status(400).json({ 
        success: false, 
        message: 'All fields are required' 
      });
    }

    // Only allow Customer role
    if (role && role !== 'Customer') {
      return res.status(400).json({ 
        success: false, 
        message: 'Only Customer role is allowed' 
      });
    }

    // Check if user already exists
    const [existingUsers] = await pool.execute(
      'SELECT uid, username, email FROM KodUser WHERE uid = ? OR username = ? OR email = ?',
      [uid, username, email]
    );

    if (existingUsers.length > 0) {
      return res.status(400).json({ 
        success: false, 
        message: 'User with this uid, username, or email already exists' 
      });
    }

    // Hash password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Insert user with default balance of 100000
    await pool.execute(
      `INSERT INTO KodUser (uid, username, email, password, balance, phone, role) 
       VALUES (?, ?, ?, ?, 100000.00, ?, ?)`,
      [uid, username, email, hashedPassword, phone, role || 'Customer']
    );

    res.status(201).json({ 
      success: true, 
      message: 'Registration successful. Please login.' 
    });

  } catch (error) {
    console.error('Registration error:', error);
    const isConnectionError = error.code === 'ECONNREFUSED' || error.code === 'ETIMEDOUT' || error.code === 'ENOTFOUND' || error.errno === -4078;
    res.status(500).json({ 
      success: false, 
      message: isConnectionError 
        ? 'Database connection failed. Check server .env (DB_HOST, DB_USER, DB_PASSWORD, DB_NAME) and that MySQL is reachable.' 
        : 'Registration failed. Please try again.' 
    });
  }
});

// Login endpoint
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    // Validation
    if (!username || !password) {
      return res.status(400).json({ 
        success: false, 
        message: 'Username and password are required' 
      });
    }

    // Find user by username
    const [users] = await pool.execute(
      'SELECT uid, username, password, role FROM KodUser WHERE username = ?',
      [username]
    );

    if (users.length === 0) {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid username or password' 
      });
    }

    const user = users[0];

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid username or password' 
      });
    }

    // Generate JWT token
    const jwtSecret = process.env.JWT_SECRET || 'default-secret-key';
    const token = jwt.sign(
      { 
        username: user.username,
        role: user.role 
      },
      jwtSecret,
      { 
        subject: user.username,
        expiresIn: '24h' 
      }
    );

    // Calculate expiry time (24 hours from now)
    const expiryDate = new Date();
    expiryDate.setHours(expiryDate.getHours() + 24);

    // Store token in UserToken table
    await pool.execute(
      'INSERT INTO UserToken (token, uid, expiry) VALUES (?, ?, ?)',
      [token, user.uid, expiryDate]
    );

    // Set token in HTTP-only cookie
    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 24 * 60 * 60 * 1000 // 24 hours
    });

    res.json({ 
      success: true, 
      message: 'Login successful',
      token: token // Also send in response for frontend storage if needed
    });

  } catch (error) {
    console.error('Login error:', error);
    const isConnectionError = error.code === 'ECONNREFUSED' || error.code === 'ETIMEDOUT' || error.code === 'ENOTFOUND' || error.errno === -4078;
    res.status(500).json({ 
      success: false, 
      message: isConnectionError 
        ? 'Database connection failed. Check server .env and that MySQL is reachable.' 
        : 'Login failed. Please try again.' 
    });
  }
});

module.exports = router;
