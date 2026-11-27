const mongoose = require('mongoose');
const { generateAIResponse } = require('../services/aiService');
const { getAQIByCity } = require('../services/aqiService');
const { getWeatherByCity } = require('../services/weatherService');
const Profile = require('../models/Profile');
const Routine = require('../models/Routine');
const { buildPlannerPrompt } = require('../prompts/plannerPrompt');
const { success, error } = require('../utils/responseFormatter');

const DEFAULT_PROFILE = {
  city: 'Delhi',
  familySize: 3,
  numberOfChildren: 1,
  schedule: { workStart: '09:00', workEnd: '18:00' },
  transportationPreferences: ['metro', 'bus'],
  outdoorActivityHabits: { morningWalk: true },
  indoorEquipment: { airPurifier: true, airPurifierType: 'HEPA' },
  healthConditions: { asthma: false },
};

const generateRoutine = async (req, res, next) => {
  try {
    const { date } = req.body;
    let profile = null;
    if (mongoose.connection.readyState === 1 && req.user?._id) {
      profile = await Profile.findOne({ user: req.user._id });
    }
    if (!profile) {
      profile = { ...DEFAULT_PROFILE, city: req.user?.city || 'Delhi' };
    }

    const city = profile.city || 'Delhi';
    const [aqiData, weatherData] = await Promise.all([
      getAQIByCity(city),
      getWeatherByCity(city),
    ]);

    const plannerPrompt = buildPlannerPrompt({ aqiData, weatherData, profile, date });
    const routine = await generateAIResponse(plannerPrompt, 'Generate my daily routine.', null);

    let routineDoc = {
      date: new Date(date || Date.now()),
      city,
      aqiAtGeneration: aqiData?.aqi || 142,
      morning:   routine.morning   || [
        { time: '07:00', label: 'Morning Indoor Exercise', type: 'indoor', recommendation: 'Opt for yoga or light stretching indoors instead of jogging.', reason: 'Outdoor PM2.5 levels are highest in early morning.' }
      ],
      afternoon: routine.afternoon || [
        { time: '13:00', label: 'Commute / Lunch', type: 'transport', recommendation: 'Use public transit or carpooling.', reason: 'Reduces individual pollution footprint.' }
      ],
      evening:   routine.evening   || [
        { time: '18:30', label: 'Home Ventilation', type: 'ventilation', recommendation: 'Keep windows closed; run air purifier on medium.', reason: 'Traffic peak hours elevate smog.' }
      ],
      night:     routine.night     || [
        { time: '22:00', label: 'Night Air Purification', type: 'indoor', recommendation: 'Run HEPA purifier in bedroom on silent mode.', reason: 'Protects respiratory recovery during sleep.' }
      ],
      generatedBy: 'ai',
    };

    if (mongoose.connection.readyState === 1 && req.user?._id) {
      routineDoc = await Routine.findOneAndUpdate(
        { user: req.user._id, date: new Date(date || Date.now()).setHours(0, 0, 0, 0) },
        { user: req.user._id, ...routineDoc },
        { upsert: true, new: true }
      );
    }

    return success(res, {
      routine: routineDoc,
      summary: routine.summary || 'Prioritize indoor activities and keep purifiers running during high pollution hours.',
      keyAdvice: routine.keyAdvice || ['Avoid morning outdoor workouts', 'Wear N95 if commuting', 'Run air purifier in bedrooms'],
      context: { aqi: aqiData?.aqi, weather: weatherData?.description, dataSource: aqiData?.dataSource },
    });
  } catch (err) {
    next(err);
  }
};

const getRoutine = async (req, res, next) => {
  try {
    const { date } = req.query;
    if (mongoose.connection.readyState !== 1 || !req.user?._id) {
      return error(res, 'No routine found. Generate one first.', 404);
    }
    const query = { user: req.user._id };
    if (date) {
      const d = new Date(date);
      query.date = { $gte: new Date(d.setHours(0,0,0,0)), $lt: new Date(d.setHours(23,59,59,999)) };
    }
    const routine = await Routine.findOne(query).sort({ createdAt: -1 });
    if (!routine) return error(res, 'No routine found. Generate one first.', 404);
    return success(res, { routine });
  } catch (err) {
    next(err);
  }
};

module.exports = { generateRoutine, getRoutine };
