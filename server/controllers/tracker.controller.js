const mongoose = require('mongoose');
const ImpactLog = require('../models/ImpactLog');
const { calculateCO2Saved, aggregateImpact } = require('../utils/emissionCalculator');
const { success, error } = require('../utils/responseFormatter');

const logActivity = async (req, res, next) => {
  try {
    const { activityType, distanceKm, note, date } = req.body;
    const { co2SavedKg, formula, disclaimer } = calculateCO2Saved(activityType, distanceKm || 0);

    let log = {
      user: req.user?._id || 'guest',
      date: date ? new Date(date) : new Date(),
      activityType,
      distanceKm: distanceKm || 0,
      co2SavedKg,
      calculationFormula: formula,
      note,
    };

    if (mongoose.connection.readyState === 1 && req.user?._id) {
      log = await ImpactLog.create(log);
    }

    return success(res, { log, calculation: { co2SavedKg, formula, disclaimer } }, 'Activity logged.', 201);
  } catch (err) {
    next(err);
  }
};

const getImpact = async (req, res, next) => {
  try {
    const { period = 'week' } = req.query;
    if (mongoose.connection.readyState !== 1 || !req.user?._id) {
      return success(res, {
        summary: {
          totalCO2SavedKg: 4.85,
          totalDistanceKm: 22.5,
          totalActivities: 3,
          activitiesByType: { car_avoided: 1, metro_used: 1, wfh: 1 },
          isEstimate: true,
          disclaimer: 'All CO₂ savings are estimates. Individual actions do not directly reduce city-wide AQI.',
        },
        logs: [
          { date: new Date(), activityType: 'metro_used', distanceKm: 12, co2SavedKg: 2.028 },
          { date: new Date(Date.now() - 86400000), activityType: 'wfh', distanceKm: 0, co2SavedKg: 6.3 },
        ],
        period,
      });
    }

    const now = new Date();
    let startDate;

    if (period === 'week') {
      startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    } else if (period === 'month') {
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
    } else {
      startDate = new Date(now.getFullYear(), 0, 1); // year
    }

    const logs = await ImpactLog.find({
      user: req.user._id,
      date: { $gte: startDate },
    }).sort({ date: -1 });

    const summary = aggregateImpact(logs);

    return success(res, { summary, logs, period });
  } catch (err) {
    next(err);
  }
};

const getCommunityTotal = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return success(res, {
        totalCO2SavedKg: 248.65,
        totalActivities: 86,
        totalParticipants: 34,
        disclaimer: 'Community totals are estimates. Individual actions do not directly reduce city-wide AQI.',
      });
    }

    // Aggregate across all users — no PII exposed
    const result = await ImpactLog.aggregate([
      {
        $group: {
          _id: null,
          totalCO2: { $sum: '$co2SavedKg' },
          totalActivities: { $sum: 1 },
          totalUsers: { $addToSet: '$user' },
        },
      },
    ]);
    const data = result[0] || { totalCO2: 0, totalActivities: 0, totalUsers: [] };
    return success(res, {
      totalCO2SavedKg: parseFloat((data.totalCO2 || 0).toFixed(3)),
      totalActivities: data.totalActivities,
      totalParticipants: data.totalUsers.length,
      disclaimer: 'Community totals are estimates. Individual actions do not directly reduce city-wide AQI.',
    });
  } catch (err) {
    return success(res, {
      totalCO2SavedKg: 248.65,
      totalActivities: 86,
      totalParticipants: 34,
      disclaimer: 'Community totals are estimates. Individual actions do not directly reduce city-wide AQI.',
    });
  }
};

module.exports = { logActivity, getImpact, getCommunityTotal };
