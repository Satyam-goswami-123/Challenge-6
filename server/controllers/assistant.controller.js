/**
 * AI Assistant Controller for conversational air quality guidance.
 * @module controllers/assistant
 */
const { generateAIResponse } = require('../services/aiService');
const { getAQIByCity } = require('../services/aqiService');
const { getWeatherByCity } = require('../services/weatherService');
const Profile = require('../models/Profile');
const { buildAssistantSystemPrompt, sanitizeUserMessage } = require('../prompts/assistantPrompt');
const { success, error } = require('../utils/responseFormatter');
const crypto = require('crypto');

/**
 * Handles conversational queries by combining live air quality context and user profile.
 * @async
 * @param {import('express').Request} req - Express request with message and optional city.
 * @param {import('express').Response} res - Express response.
 * @param {import('express').NextFunction} next - Express next handler.
 * @returns {Promise<void>} Structured AI recommendation with precautions and reasoning.
 */
const chat = async (req, res, next) => {
  try {
    const { message, city } = req.body;

    const sanitized = sanitizeUserMessage(message);
    if (!sanitized) return error(res, 'Please enter a valid message.', 400);

    // Load context in parallel
    const targetCity = city || req.user?.profile?.city || 'Delhi';
    const [aqiData, weatherData, profile] = await Promise.all([
      getAQIByCity(targetCity),
      getWeatherByCity(targetCity),
      req.user ? Profile.findOne({ user: req.user._id }) : Promise.resolve(null),
    ]);

    const systemPrompt = buildAssistantSystemPrompt({ aqiData, weatherData, profile });

    // Cache key based on message + current AQI (rounded to 10) + city
    const aqiRounded = Math.round((aqiData?.aqi || 0) / 10) * 10;
    const cacheKey = `ai:chat:${crypto.createHash('md5').update(`${targetCity}:${aqiRounded}:${sanitized}`).digest('hex')}`;

    const aiResponse = await generateAIResponse(systemPrompt, sanitized, cacheKey);

    return success(res, {
      message: sanitized,
      response: aiResponse,
      context: {
        city: targetCity,
        aqi: aqiData?.aqi,
        aqiCategory: aqiData?.category?.label,
        dataSource: aqiData?.dataSource,
      },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { chat };
