const { getAQIByCity, searchCities } = require('../services/aqiService');
const { getWeatherByCity } = require('../services/weatherService');
const { getAQICategory, getPrecautions } = require('../utils/aqiHelpers');
const { success, error } = require('../utils/responseFormatter');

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
