const rateLimit = require('express-rate-limit');

const createRateLimiter = (windowMs, max, message) =>
  rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message },
    skip: (req) => process.env.NODE_ENV === 'test',
  });

const generalLimiter = createRateLimiter(
  parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  parseInt(process.env.RATE_LIMIT_MAX) || 100,
  'Too many requests. Please try again later.'
);

const aiLimiter = createRateLimiter(
  15 * 60 * 1000, // 15 min
  parseInt(process.env.AI_RATE_LIMIT_MAX) || 20,
  'Too many AI requests. Please wait before sending another message.'
);

const authLimiter = createRateLimiter(
  60 * 60 * 1000, // 1 hour
  10,
  'Too many authentication attempts. Please try again in an hour.'
);

module.exports = { generalLimiter, aiLimiter, authLimiter };
