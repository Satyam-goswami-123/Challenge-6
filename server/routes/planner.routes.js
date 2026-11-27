const express = require('express');
const { body } = require('express-validator');
const { generateRoutine, getRoutine } = require('../controllers/planner.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { aiLimiter } = require('../middleware/rateLimit.middleware');
const { validate } = require('../middleware/validate.middleware');

const router = express.Router();

router.post('/generate', aiLimiter, authenticate, [
  body('date').optional().isISO8601().withMessage('Date must be valid ISO 8601'),
], validate, generateRoutine);

router.get('/', authenticate, getRoutine);

module.exports = router;
