const express = require('express');
const { body } = require('express-validator');
const { chat } = require('../controllers/assistant.controller');
const { optionalAuth } = require('../middleware/auth.middleware');
const { aiLimiter } = require('../middleware/rateLimit.middleware');
const { validate } = require('../middleware/validate.middleware');

const router = express.Router();

router.post('/chat', aiLimiter, optionalAuth, [
  body('message').trim().notEmpty().withMessage('Message is required').isLength({ max: 1000 }),
  body('city').optional().trim().isLength({ min: 2, max: 100 }),
], validate, chat);

module.exports = router;
