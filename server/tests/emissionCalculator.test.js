const { calculateCO2Saved, aggregateImpact } = require('../utils/emissionCalculator');

describe('calculateCO2Saved', () => {
  test('car_avoided calculates correctly', () => {
    const r = calculateCO2Saved('car_avoided', 10);
    expect(r.co2SavedKg).toBeCloseTo(2.1);
    expect(r.isEstimate).toBe(true);
    expect(r.formula).toContain('kg CO');
  });

  test('bus_used saves less than car_avoided for same distance', () => {
    const bus = calculateCO2Saved('bus_used', 10);
    const car = calculateCO2Saved('car_avoided', 10);
    expect(bus.co2SavedKg).toBeLessThan(car.co2SavedKg);
  });

  test('metro_used saves more than bus for same distance', () => {
    const metro = calculateCO2Saved('metro_used', 10);
    const bus   = calculateCO2Saved('bus_used', 10);
    expect(metro.co2SavedKg).toBeGreaterThan(bus.co2SavedKg);
  });

  test('combined_delivery returns fixed estimate', () => {
    const r = calculateCO2Saved('combined_delivery', 0);
    expect(r.co2SavedKg).toBeGreaterThan(0);
  });

  test('wfh returns positive saving', () => {
    const r = calculateCO2Saved('wfh');
    expect(r.co2SavedKg).toBeGreaterThan(0);
  });

  test('unknown type returns 0', () => {
    const r = calculateCO2Saved('unknown_type', 5);
    expect(r.co2SavedKg).toBe(0);
  });

  test('distance 0 returns 0 for car_avoided', () => {
    const r = calculateCO2Saved('car_avoided', 0);
    expect(r.co2SavedKg).toBe(0);
  });
});

describe('aggregateImpact', () => {
  const logs = [
    { co2SavedKg: 1.5, distanceKm: 10, activityType: 'car_avoided' },
    { co2SavedKg: 0.8, distanceKm: 5,  activityType: 'bus_used' },
    { co2SavedKg: 2.1, distanceKm: 0,  activityType: 'wfh' },
  ];

  test('sums CO2 correctly', () => {
    const r = aggregateImpact(logs);
    expect(r.totalCO2SavedKg).toBeCloseTo(4.4);
  });

  test('counts activities', () => {
    const r = aggregateImpact(logs);
    expect(r.totalActivities).toBe(3);
  });

  test('groups by type', () => {
    const r = aggregateImpact(logs);
    expect(r.activitiesByType.car_avoided).toBe(1);
    expect(r.activitiesByType.bus_used).toBe(1);
  });

  test('isEstimate is always true', () => {
    expect(aggregateImpact([]).isEstimate).toBe(true);
  });
});
