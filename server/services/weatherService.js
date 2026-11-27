const axios = require('axios');
const { genCache, get, set } = require('./cacheService');
const { API_TIMEOUT_MS } = require('../config/constants');

const getDemoWeather = (city) => ({
  city,
  temperature: 18,
  feelsLike: 15,
  humidity: 72,
  windSpeed: 3.2,
  windDirection: 'NW',
  description: 'Hazy',
  visibility: 2000,
  dataSource: 'demo',
  demoNotice: 'Weather data unavailable. These are sample values for demonstration.',
});

/**
 * Fetches current weather for a city from OpenWeatherMap.
 * Returns clearly labeled demo data if API key unavailable.
 */
const getWeatherByCity = async (city) => {
  const cacheKey = `weather:${city.toLowerCase().trim()}`;
  const cached = get(genCache, cacheKey);
  if (cached) return { ...cached, dataSource: 'cached' };

  const apiKey = process.env.OPENWEATHER_API_KEY;
  if (!apiKey || apiKey === 'your_openweather_key_here') {
    console.warn('[Weather] No OpenWeather key configured — returning demo data.');
    return getDemoWeather(city);
  }

  try {
    const response = await axios.get('https://api.openweathermap.org/data/2.5/weather', {
      params: { q: city, appid: apiKey, units: 'metric' },
      timeout: API_TIMEOUT_MS,
    });

    const d = response.data;
    const result = {
      city: d.name,
      country: d.sys?.country,
      temperature: Math.round(d.main.temp),
      feelsLike:   Math.round(d.main.feels_like),
      humidity:    d.main.humidity,
      windSpeed:   d.wind?.speed,
      windDirection: degToCompass(d.wind?.deg),
      description: d.weather?.[0]?.description || '',
      icon:        d.weather?.[0]?.icon,
      visibility:  d.visibility,
      pressure:    d.main?.pressure,
      dataSource: 'live',
    };

    set(genCache, cacheKey, result, 600); // 10-min cache
    return result;

  } catch (err) {
    console.error('[Weather] Fetch error:', err.message);
    return getDemoWeather(city);
  }
};

const degToCompass = (deg) => {
  if (deg == null) return 'Unknown';
  const dirs = ['N','NE','E','SE','S','SW','W','NW'];
  return dirs[Math.round(deg / 45) % 8];
};

module.exports = { getWeatherByCity };
