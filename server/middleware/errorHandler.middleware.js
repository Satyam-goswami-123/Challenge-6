const { error } = require('../utils/responseFormatter');
const logger = require('../utils/logger');

/**
 * Centralized error handler — always last middleware in app.js.
 * Never exposes stack traces or sensitive info to clients.
 */
const errorHandler = (err, req, res, next) => {
  logger.error(`${req.method} ${req.path}: ${err.message}`);

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map(e => e.message);
    return error(res, messages.join('. '), 422);
  }

  // Mongoose duplicate key
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    return error(res, `${field} already exists.`, 409);
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    return error(res, 'Invalid token.', 401);
  }

  // Axios / external API timeout
  if (err.code === 'ECONNABORTED' || err.code === 'ETIMEDOUT') {
    return error(res, 'External service timed out. Please try again.', 503);
  }

  const statusCode = err.statusCode || err.status || 500;
  const message = statusCode < 500 ? err.message : 'An unexpected error occurred.';
  return error(res, message, statusCode);
};

const notFound = (req, res) => {
  return error(res, `Route not found: ${req.method} ${req.path}`, 404);
};

module.exports = { errorHandler, notFound };
