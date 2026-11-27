const express = require('express');
const mongoose = require('mongoose');
const { body } = require('express-validator');
const Profile = require('../models/Profile');
const { authenticate, optionalAuth } = require('../middleware/auth.middleware');
const { validate } = require('../middleware/validate.middleware');
const { generateAIResponse } = require('../services/aiService');
const { getAQIByCity } = require('../services/aqiService');
const { buildIndoorGuidePrompt } = require('../prompts/indoorGuidePrompt');
const { success, error } = require('../utils/responseFormatter');

const router = express.Router();

router.get('/', authenticate, async (req, res, next) => {
  try {
    const profile = await Profile.findOne({ user: req.user._id });
    if (!profile) return error(res, 'Profile not found.', 404);
    return success(res, { profile });
  } catch (err) {
    next(err);
  }
});

router.put('/', authenticate, [
  body('city').optional().trim().isLength({ min: 2, max: 100 }),
  body('familySize').optional().isInt({ min: 1, max: 20 }),
  body('numberOfChildren').optional().isInt({ min: 0, max: 15 }),
  body('language').optional().isIn(['en', 'hi']),
], validate, async (req, res, next) => {
  try {
    const allowedFields = [
      'city', 'familySize', 'numberOfChildren', 'schedule',
      'transportationPreferences', 'outdoorActivityHabits',
      'indoorEquipment', 'healthConditions', 'language',
    ];
    const updates = {};
    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    });

    const profile = await Profile.findOneAndUpdate(
      { user: req.user._id },
      { $set: updates },
      { new: true, upsert: true, runValidators: true }
    );
    return success(res, { profile }, 'Profile updated.');
  } catch (err) {
    next(err);
  }
});

// Indoor air quality guide (AI-powered, accessible without login)
router.get('/indoor-guide', optionalAuth, async (req, res, next) => {
  try {
    let profile = null;
    if (mongoose.connection.readyState === 1 && req.user?._id) {
      profile = await Profile.findOne({ user: req.user._id });
    }
    if (!profile) {
      profile = {
        city: 'Delhi',
        familySize: 3,
        numberOfChildren: 1,
        healthConditions: { asthma: false, elderlyMember: false },
        indoorEquipment: { airPurifier: true, airPurifierType: 'HEPA', acUnit: true },
      };
    }

    const city = profile.city || 'Delhi';
    const aqiData = await getAQIByCity(city);
    const prompt = buildIndoorGuidePrompt({ aqiData, profile });
    const guide = await generateAIResponse(
      prompt,
      'Generate indoor air quality guide.',
      `indoor:${city}:${Math.round((aqiData?.aqi || 0) / 10) * 10}`
    );
    return success(res, { guide, aqiContext: { aqi: aqiData?.aqi, city, dataSource: aqiData?.dataSource } });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
