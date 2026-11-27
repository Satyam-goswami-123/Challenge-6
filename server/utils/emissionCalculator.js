const { EMISSION_FACTORS } = require('../config/constants');

/**
 * Calculates estimated CO2 saved (kg) for a given activity.
 * Returns the value and the transparent formula used.
 * All results are labeled as ESTIMATES.
 */
const calculateCO2Saved = (activityType, distanceKm = 0) => {
  let co2SavedKg = 0;
  let formula = '';

  switch (activityType) {
    case 'car_avoided':
      co2SavedKg = distanceKm * EMISSION_FACTORS.carKmCO2;
      formula = `${distanceKm} km × ${EMISSION_FACTORS.carKmCO2} kg CO₂/km (avg petrol car) = ${co2SavedKg.toFixed(3)} kg CO₂`;
      break;

    case 'bus_used':
      // saved vs driving alone in a car
      co2SavedKg = distanceKm * (EMISSION_FACTORS.carKmCO2 - EMISSION_FACTORS.busKmCO2);
      formula = `${distanceKm} km × (${EMISSION_FACTORS.carKmCO2} - ${EMISSION_FACTORS.busKmCO2}) kg CO₂/km = ${co2SavedKg.toFixed(3)} kg CO₂ vs driving`;
      break;

    case 'metro_used':
      co2SavedKg = distanceKm * (EMISSION_FACTORS.carKmCO2 - EMISSION_FACTORS.metroKmCO2);
      formula = `${distanceKm} km × (${EMISSION_FACTORS.carKmCO2} - ${EMISSION_FACTORS.metroKmCO2}) kg CO₂/km = ${co2SavedKg.toFixed(3)} kg CO₂ vs driving`;
      break;

    case 'cycling':
    case 'walking':
      co2SavedKg = distanceKm * EMISSION_FACTORS.carKmCO2;
      formula = `${distanceKm} km × ${EMISSION_FACTORS.carKmCO2} kg CO₂/km (car baseline) = ${co2SavedKg.toFixed(3)} kg CO₂`;
      break;

    case 'carpooling':
      co2SavedKg = distanceKm * EMISSION_FACTORS.carKmCO2 * 0.5; // sharing halves per-person emissions
      formula = `${distanceKm} km × ${EMISSION_FACTORS.carKmCO2} × 0.5 (carpooling factor) = ${co2SavedKg.toFixed(3)} kg CO₂`;
      break;

    case 'combined_delivery':
      co2SavedKg = EMISSION_FACTORS.deliverySaved;
      formula = `Fixed estimate: ${EMISSION_FACTORS.deliverySaved} kg CO₂ per combined delivery vs individual deliveries`;
      break;

    case 'wfh':
      // Average commute 15km each way, one round trip avoided
      co2SavedKg = 15 * 2 * EMISSION_FACTORS.carKmCO2;
      formula = `15 km × 2 (round trip) × ${EMISSION_FACTORS.carKmCO2} kg CO₂/km = ${co2SavedKg.toFixed(3)} kg CO₂ (assumes 15km avg commute)`;
      break;

    default:
      co2SavedKg = 0;
      formula = 'Unknown activity type — no calculation performed.';
  }

  return {
    co2SavedKg: parseFloat(co2SavedKg.toFixed(3)),
    formula,
    isEstimate: true,
    disclaimer: 'This is an estimate based on average emission factors. Individual results vary.',
  };
};

/**
 * Aggregates impact logs into weekly/monthly summaries.
 */
const aggregateImpact = (logs) => {
  const totalCO2 = logs.reduce((sum, log) => sum + (log.co2SavedKg || 0), 0);
  const totalDistance = logs.reduce((sum, log) => sum + (log.distanceKm || 0), 0);
  const activitiesByType = logs.reduce((acc, log) => {
    acc[log.activityType] = (acc[log.activityType] || 0) + 1;
    return acc;
  }, {});

  return {
    totalCO2SavedKg: parseFloat(totalCO2.toFixed(3)),
    totalDistanceKm: parseFloat(totalDistance.toFixed(1)),
    totalActivities: logs.length,
    activitiesByType,
    isEstimate: true,
    disclaimer: 'All CO₂ savings are estimates. Individual actions do not directly reduce city-wide AQI.',
  };
};

module.exports = { calculateCO2Saved, aggregateImpact };
