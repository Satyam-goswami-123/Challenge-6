const express = require('express');
const { getAQI, searchCity } = require('../controllers/aqi.controller');
const { optionalAuth } = require('../middleware/auth.middleware');

const router = express.Router();

router.get('/search', optionalAuth, searchCity);
router.get('/:city', optionalAuth, getAQI);

module.exports = router;
