// AQI category helper — mirrors server-side logic, no live data invented
export const AQI_CATEGORIES = [
  { min: 0,   max: 50,  label: 'Good',                        colorClass: 'aqi-good',      badgeClass: 'badge-green',  hex: '#22c55e' },
  { min: 51,  max: 100, label: 'Moderate',                    colorClass: 'aqi-moderate',  badgeClass: 'badge-yellow', hex: '#eab308' },
  { min: 101, max: 150, label: 'Unhealthy for Sensitive Groups', colorClass: 'aqi-sensitive', badgeClass: 'badge-orange', hex: '#f97316' },
  { min: 151, max: 200, label: 'Unhealthy',                   colorClass: 'aqi-unhealthy', badgeClass: 'badge-red',    hex: '#ef4444' },
  { min: 201, max: 300, label: 'Very Unhealthy',              colorClass: 'aqi-very',      badgeClass: 'badge-purple', hex: '#a855f7' },
  { min: 301, max: 500, label: 'Hazardous',                   colorClass: 'aqi-hazardous', badgeClass: 'badge-maroon', hex: '#7f1d1d' },
];

export const getAQICategory = (aqi) => {
  if (aqi == null || isNaN(aqi)) return null;
  const num = Number(aqi);
  return AQI_CATEGORIES.find(c => num >= c.min && num <= c.max) || AQI_CATEGORIES[AQI_CATEGORIES.length - 1];
};

export const formatAQI = (aqi) => (aqi != null ? Math.round(aqi) : '—');

export const POLLUTANT_LABELS = {
  pm25: 'PM2.5',
  pm10: 'PM10',
  o3:   'Ozone (O₃)',
  no2:  'Nitrogen Dioxide (NO₂)',
  so2:  'Sulfur Dioxide (SO₂)',
  co:   'Carbon Monoxide (CO)',
};

export const POLLUTANT_UNITS = {
  pm25: 'µg/m³',
  pm10: 'µg/m³',
  o3:   'ppb',
  no2:  'ppb',
  so2:  'ppb',
  co:   'ppm',
};
