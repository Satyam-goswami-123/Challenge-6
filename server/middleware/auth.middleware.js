const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const User = require('../models/User');
const { error } = require('../utils/responseFormatter');

const authenticate = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return error(res, 'Database is not connected. Please ensure MongoDB is running.', 503);
    }

    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return error(res, 'Authentication required. Please log in.', 401);
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      return error(res, 'User not found. Token may be invalid.', 401);
    }

    req.user = user;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return error(res, 'Session expired. Please log in again.', 401);
    }
    return error(res, 'Invalid authentication token.', 401);
  }
};

// Optional auth — attaches user if token present, doesn't block if absent
const optionalAuth = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const authHeader = req.headers.authorization;
      if (authHeader && authHeader.startsWith('Bearer ')) {
        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = await User.findById(decoded.id).select('-password');
      }
    }
  } catch {
    // ignore token errors for optional auth
  }
  next();
};

module.exports = { authenticate, optionalAuth };
