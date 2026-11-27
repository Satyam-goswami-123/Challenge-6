const { getAQICategory, getPrecautions } = require('../utils/aqiHelpers');

describe('getAQICategory', () => {
  test('returns Good for AQI 0', () => {
    expect(getAQICategory(0).label).toBe('Good');
  });
  test('returns Good for AQI 50', () => {
    expect(getAQICategory(50).label).toBe('Good');
  });
  test('returns Moderate for AQI 51', () => {
    expect(getAQICategory(51).label).toBe('Moderate');
  });
  test('returns Moderate for AQI 100', () => {
    expect(getAQICategory(100).label).toBe('Moderate');
  });
  test('returns Unhealthy for Sensitive Groups for AQI 101', () => {
    expect(getAQICategory(101).label).toBe('Unhealthy for Sensitive Groups');
  });
  test('returns Unhealthy for AQI 151', () => {
    expect(getAQICategory(151).label).toBe('Unhealthy');
  });
  test('returns Very Unhealthy for AQI 201', () => {
    expect(getAQICategory(201).label).toBe('Very Unhealthy');
  });
  test('returns Hazardous for AQI 301', () => {
    expect(getAQICategory(301).label).toBe('Hazardous');
  });
  test('returns Hazardous for AQI 500', () => {
    expect(getAQICategory(500).label).toBe('Hazardous');
  });
  test('returns null for null AQI', () => {
    expect(getAQICategory(null)).toBeNull();
  });
  test('returns null for NaN AQI', () => {
    expect(getAQICategory('invalid')).toBeNull();
  });
});

describe('getPrecautions', () => {
  test('returns non-empty array for unhealthy AQI', () => {
    const p = getPrecautions(160);
    expect(Array.isArray(p)).toBe(true);
    expect(p.length).toBeGreaterThan(0);
  });
  test('returns mask advice for hazardous AQI', () => {
    const p = getPrecautions(400).join(' ');
    expect(p.toLowerCase()).toContain('mask');
  });
  test('returns positive message for good AQI', () => {
    const p = getPrecautions(25).join(' ');
    expect(p.toLowerCase()).toContain('good');
  });
});
