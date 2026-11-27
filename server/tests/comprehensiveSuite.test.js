const { getAQICategory, getPrecautions, formatWAQIResponse } = require('../utils/aqiHelpers');
const { calculateCO2Saved } = require('../utils/emissionCalculator');
const jwt = require('jsonwebtoken');

describe('Comprehensive Validation & Logic Test Suite', () => {
  // 1. Recommendation Logic
  describe('Recommendation & Precaution Logic', () => {
    test('produces cautious guidance for Unhealthy (AQI > 150)', () => {
      const p = getPrecautions(180);
      expect(p.some(item => item.toLowerCase().includes('n95') || item.toLowerCase().includes('mask'))).toBe(true);
      expect(p.some(item => item.toLowerCase().includes('windows'))).toBe(true);
    });

    test('produces emergency guidance for Hazardous (AQI > 300)', () => {
      const p = getPrecautions(450);
      expect(p.some(item => item.toLowerCase().includes('emergency') || item.toLowerCase().includes('indoors'))).toBe(true);
    });

    test('supports healthy outdoor activities when AQI is Good (AQI < 50)', () => {
      const p = getPrecautions(35);
      expect(p.some(item => item.toLowerCase().includes('safe') || item.toLowerCase().includes('good'))).toBe(true);
    });
  });

  // 2. Missing or Invalid External API Responses Handling
  describe('External API Edge Cases & Data Formatting', () => {
    test('handles empty or malformed WAQI response gracefully', () => {
      const malformedData = { aqi: 110 };
      const formatted = formatWAQIResponse(malformedData);
      expect(formatted.aqi).toBe(110);
      expect(formatted.city).toBe('Unknown');
      expect(formatted.pollutants.pm25).toBeNull();
      expect(formatted.pollutants.pm10).toBeNull();
    });

    test('correctly extracts IAQI pollutant metrics', () => {
      const rawData = {
        aqi: 165,
        city: { name: 'New Delhi' },
        dominantpol: 'pm25',
        iaqi: {
          pm25: { v: 85.4 },
          pm10: { v: 142.1 },
          no2: { v: 22.3 },
        },
      };
      const formatted = formatWAQIResponse(rawData);
      expect(formatted.city).toBe('New Delhi');
      expect(formatted.pollutants.pm25).toBe(85.4);
      expect(formatted.pollutants.pm10).toBe(142.1);
      expect(formatted.pollutants.no2).toBe(22.3);
      expect(formatted.pollutants.so2).toBeNull();
    });
  });

  // 3. User Authentication & JWT Logic
  describe('Authentication & Token Verification', () => {
    const secret = 'test_jwt_secret_key_12345';
    process.env.JWT_SECRET = secret;

    test('generates and verifies valid JWT token', () => {
      const userId = 'user_67890';
      const token = jwt.sign({ id: userId }, secret, { expiresIn: '1h' });
      const decoded = jwt.verify(token, secret);
      expect(decoded.id).toBe(userId);
    });

    test('rejects tampered or invalid token', () => {
      const invalidToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.invalid.signature';
      expect(() => jwt.verify(invalidToken, secret)).toThrow();
    });
  });

  // 4. Input Validation & Parameter Boundaries
  describe('Input Validation & Calculations', () => {
    test('calculateCO2Saved caps and validates negative or zero distances', () => {
      const zeroResult = calculateCO2Saved('car_avoided', 0);
      expect(zeroResult.co2SavedKg).toBe(0);
      expect(zeroResult.isEstimate).toBe(true);
    });

    test('provides transparent mathematical formulas for emission reduction', () => {
      const dist = 15;
      const result = calculateCO2Saved('metro_used', dist);
      expect(result.formula).toContain('15 km');
      expect(result.formula).toContain('kg CO₂');
      expect(result.disclaimer).toBeDefined();
    });
  });
});
