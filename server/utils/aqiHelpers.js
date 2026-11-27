const { AQI_CATEGORIES } = require('../config/constants');

/**
 * Returns the AQI category object for a given numeric AQI value.
 */
const getAQICategory = (aqi) => {
  if (aqi == null || isNaN(aqi)) return null;
  const numAqi = Number(aqi);
  return AQI_CATEGORIES.find(c => numAqi >= c.min && numAqi <= c.max) || AQI_CATEGORIES[AQI_CATEGORIES.length - 1];
};

/**
 * Returns practical precautions array based on AQI level.
 */
const getPrecautions = (aqi) => {
  const cat = getAQICategory(aqi);
  if (!cat) return [];

  const precautionMap = {
    'Good': [
      'Air quality is good today — enjoy outdoor activities.',
      'No special precautions needed for most people.',
    ],
    'Moderate': [
      'Unusually sensitive individuals should consider reducing prolonged outdoor exertion.',
      'Keep windows open for ventilation.',
    ],
    'Unhealthy for Sensitive Groups': [
      'Children, elderly, and people with respiratory conditions should limit outdoor activity.',
      'Consider wearing an N95 mask outdoors.',
      'Keep windows closed if outdoor AQI is high.',
      'Run air purifier if available.',
    ],
    'Unhealthy': [
      'Everyone should reduce outdoor exertion.',
      'Wear an N95 mask when going outside.',
      'Keep windows and doors closed.',
      'Run air purifier on high setting.',
      'Avoid outdoor exercise — substitute with indoor alternatives.',
      'Children and elderly should stay indoors.',
    ],
    'Very Unhealthy': [
      'Avoid all non-essential outdoor activities.',
      'Wear N95 or higher-rated mask if going out.',
      'Seal window gaps if possible.',
      'Run air purifier continuously.',
      'Monitor health symptoms — seek medical advice if breathing difficulty occurs.',
      'Work from home if possible.',
    ],
    'Hazardous': [
      'Emergency conditions — remain indoors.',
      'Do not go outside unless absolutely necessary.',
      'If going out is unavoidable, wear N95+ mask and minimize exposure time.',
      'Seal gaps around windows and doors.',
      'Run air purifier at maximum setting.',
      'Seek medical attention immediately if symptoms develop.',
      'Follow local government advisories.',
    ],
  };

  return precautionMap[cat.label] || [];
};

/**
 * Formats AQI data from WAQI API response into our standard shape.
 */
const formatWAQIResponse = (data) => {
  const iaqi = data.iaqi || {};
  return {
    aqi: data.aqi,
    city: data.city?.name || 'Unknown',
    station: data.city?.name,
    dominantPollutant: data.dominantpol || null,
    pollutants: {
      pm25: iaqi.pm25?.v ?? null,
      pm10: iaqi.pm10?.v ?? null,
      o3:   iaqi.o3?.v ?? null,
      no2:  iaqi.no2?.v ?? null,
      so2:  iaqi.so2?.v ?? null,
      co:   iaqi.co?.v ?? null,
    },
    updatedAt: data.time?.s || new Date().toISOString(),
    dataSource: 'live',
  };
};

module.exports = { getAQICategory, getPrecautions, formatWAQIResponse };
