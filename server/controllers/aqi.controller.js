/**
 * AQI and Weather controller for querying live/cached environmental metrics.
 * @module controllers/aqi
 */
const { getAQIByCity, searchCities } = require('../services/aqiService');
const { getWeatherByCity } = require('../services/weatherService');
const { getAQICategory, getPrecautions } = require('../utils/aqiHelpers');
const { success, error } = require('../utils/responseFormatter');

/**
 * Retrieves AQI, pollutant breakdown, and local weather for a specified city.
 * @async
 * @param {import('express').Request} req - Express request object containing city param.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next middleware function.
 * @returns {Promise<void>} JSON payload with AQI data, weather, precautions, and classification.
 */
const getAQI = async (req, res, next) => {
  try {
    const { city } = req.params;
    if (!city || city.trim().length < 2) {
      return error(res, 'Please provide a valid city name.', 400);
    }

    const [aqiData, weatherData] = await Promise.all([
      getAQIByCity(city.trim()),
      getWeatherByCity(city.trim()),
    ]);

    const category = aqiData.aqi ? getAQICategory(aqiData.aqi) : null;
    const precautions = aqiData.aqi ? getPrecautions(aqiData.aqi) : [];

    return success(res, { aqi: { ...aqiData, category, precautions }, weather: weatherData });
  } catch (err) {
    next(err);
  }
};

/**
 * Searches for supported global air quality measurement stations matching query.
 * @async
 * @param {import('express').Request} req - Express request containing query string `q`.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next middleware.
 * @returns {Promise<void>} List of matching city stations.
 */
const searchCity = async (req, res, next) => {
  try {
    const { q } = req.query;
    if (!q || q.length < 2) return error(res, 'Query must be at least 2 characters.', 400);
    const results = await searchCities(q);
    return success(res, results);
  } catch (err) {
    next(err);
  }
};

module.exports = { getAQI, searchCity };
