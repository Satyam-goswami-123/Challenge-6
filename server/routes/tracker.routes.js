const express = require('express');
const { body, query } = require('express-validator');
const { logActivity, getImpact, getCommunityTotal } = require('../controllers/tracker.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { validate } = require('../middleware/validate.middleware');

const router = express.Router();

router.post('/log', authenticate, [
  body('activityType').isIn([
    'car_avoided','bus_used','metro_used','cycling','walking','carpooling','combined_delivery','wfh','other'
  ]).withMessage('Invalid activity type'),
  body('distanceKm').optional().isFloat({ min: 0, max: 1000 }),
  body('note').optional().trim().isLength({ max: 200 }),
  body('date').optional().isISO8601(),
], validate, logActivity);

router.get('/', authenticate, [
  query('period').optional().isIn(['week','month','year']),
], validate, getImpact);

router.get('/community', getCommunityTotal);

module.exports = router;
