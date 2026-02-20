const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const pool = require('../config/database');

// Middleware to verify JWT token
const verifyToken = async (req, res, next) => {
  try {
    // Get token from cookie or Authorization header
    const token = req.cookies.token || req.headers.authorization?.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json({ 
        success: false, 
        message: 'No token provided. Please login.' 
      });
    }

    // Verify token signature
    const jwtSecret = process.env.JWT_SECRET || 'default-secret-key';
    let decoded;
    
    try {
      decoded = jwt.verify(token, jwtSecret);
    } catch (error) {
      if (error.name === 'TokenExpiredError') {
        return res.status(401).json({ 
          success: false, 
          message: 'Token expired. Please login again.' 
        });
      } else if (error.name === 'JsonWebTokenError') {
        return res.status(401).json({ 
          success: false, 
          message: 'Invalid token. Please login again.' 
        });
      }
      throw error;
    }

    // Check token expiry (additional check)
    const now = Math.floor(Date.now() / 1000);
    if (decoded.exp < now) {
      return res.status(401).json({ 
        success: false, 
        message: 'Token expired. Please login again.' 
      });
    }

    // Verify token exists in database and is not expired
    const [tokens] = await pool.execute(
      'SELECT * FROM UserToken WHERE token = ? AND expiry > NOW()',
      [token]
    );

    if (tokens.length === 0) {
      return res.status(401).json({ 
        success: false, 
        message: 'Token expired or invalid. Please login again.' 
      });
    }

    // Extract username from token
    req.username = decoded.sub || decoded.username;
    req.uid = tokens[0].uid;
    next();

  } catch (error) {
    console.error('Token verification error:', error);
    res.status(401).json({ 
      success: false, 
      message: 'Token verification failed. Please login again.' 
    });
  }
};

// Check Balance endpoint
router.get('/check', verifyToken, async (req, res) => {
  try {
    const username = req.username;

    // Fetch balance from KodUser table
    const [users] = await pool.execute(
      'SELECT balance FROM KodUser WHERE username = ?',
      [username]
    );

    if (users.length === 0) {
      return res.status(404).json({ 
        success: false, 
        message: 'User not found' 
      });
    }

    const balance = parseFloat(users[0].balance);

    res.json({ 
      success: true, 
      balance: balance,
      message: 'Balance retrieved successfully' 
    });

  } catch (error) {
    console.error('Balance check error:', error);
    const isConnectionError = error.code === 'ECONNREFUSED' || error.code === 'ETIMEDOUT' || error.code === 'ENOTFOUND' || error.errno === -4078;
    res.status(500).json({ 
      success: false, 
      message: isConnectionError 
        ? 'Database connection failed. Check server .env and that MySQL is reachable.' 
        : 'Failed to retrieve balance. Please try again.' 
    });
  }
});

module.exports = router;
