const axios = require('axios');
const { formatWAQIResponse, getAQICategory, getPrecautions } = require('../utils/aqiHelpers');
const { aqiCache, get, set } = require('./cacheService');
const { API_TIMEOUT_MS } = require('../config/constants');

// Demo data returned clearly labeled when API key unavailable
const getDemoData = (city) => ({
  aqi: 142,
  city,
  station: `${city} - Demo Station`,
  dominantPollutant: 'pm25',
  pollutants: { pm25: 65, pm10: 98, o3: 42, no2: 35, so2: 12, co: 8 },
  updatedAt: new Date().toISOString(),
  dataSource: 'demo',
  demoNotice: 'Live AQI data unavailable. These are sample values for demonstration only.',
});

/**
 * Fetches AQI data for a city from WAQI API.
 * Falls back to clearly labeled demo data on error.
 */
const getAQIByCity = async (city) => {
  const cacheKey = `aqi:${city.toLowerCase().trim()}`;
  const cached = get(aqiCache, cacheKey);
  if (cached) return { ...cached, dataSource: cached.dataSource === 'demo' ? 'demo' : 'cached' };

  const token = process.env.WAQI_API_TOKEN;
  if (!token || token === 'your_waqi_token_here' || token === 'demo') {
    console.warn('[AQI] No custom WAQI token configured — returning demo data.');
    const demo = getDemoData(city);
    set(aqiCache, cacheKey, demo, 60); // short cache for demo
    return demo;
  }

  try {
    const response = await axios.get(
      `https://api.waqi.info/feed/${encodeURIComponent(city)}/`,
      { params: { token }, timeout: API_TIMEOUT_MS }
    );

    const { data } = response.data;
    if (!data || data === 'Unknown station') {
      return { error: 'City not found in AQI database.', city, dataSource: 'unavailable' };
    }

    const formatted = formatWAQIResponse(data);
    const category = getAQICategory(formatted.aqi);
    const precautions = getPrecautions(formatted.aqi);

    const result = { ...formatted, category, precautions };
    set(aqiCache, cacheKey, result);
    return result;

  } catch (err) {
    console.error('[AQI] Fetch error:', err.message);
    if (err.response?.status === 403) {
      return { error: 'AQI API authorization failed. Check your WAQI token.', dataSource: 'unavailable' };
    }
    // Network / timeout — return demo with notice
    const demo = getDemoData(city);
    return demo;
  }
};

/**
 * Search for cities matching a query string.
 */
const searchCities = async (query) => {
  const token = process.env.WAQI_API_TOKEN;
  if (!token || token === 'your_waqi_token_here') {
    return { results: [], notice: 'City search requires a valid WAQI API token.' };
  }
  try {
    const response = await axios.get(
      `https://api.waqi.info/search/`,
      { params: { token, keyword: query }, timeout: API_TIMEOUT_MS }
    );
    return { results: response.data?.data || [] };
  } catch {
    return { results: [], error: 'City search temporarily unavailable.' };
  }
};

module.exports = { getAQIByCity, searchCities };
