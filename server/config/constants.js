const AQI_CATEGORIES = [
  { min: 0,   max: 50,  label: 'Good',            color: '#22c55e', description: 'Air quality is satisfactory. Outdoor activities are safe for everyone.' },
  { min: 51,  max: 100, label: 'Moderate',         color: '#eab308', description: 'Air quality is acceptable. Unusually sensitive people should consider reducing prolonged outdoor exertion.' },
  { min: 101, max: 150, label: 'Unhealthy for Sensitive Groups', color: '#f97316', description: 'Members of sensitive groups may experience health effects. The general public is less likely to be affected.' },
  { min: 151, max: 200, label: 'Unhealthy',        color: '#ef4444', description: 'Everyone may begin to experience health effects. Members of sensitive groups may experience more serious effects.' },
  { min: 201, max: 300, label: 'Very Unhealthy',   color: '#a855f7', description: 'Health alert: everyone may experience more serious health effects.' },
  { min: 301, max: 500, label: 'Hazardous',        color: '#7f1d1d', description: 'Health warning of emergency conditions. The entire population is likely to be affected.' },
];

const EMISSION_FACTORS = {
  carKmCO2: 0.21,       // kg CO2 per km (average petrol car)
  busKmCO2: 0.089,      // kg CO2 per km per passenger
  metroKmCO2: 0.041,    // kg CO2 per km per passenger
  cycleKmCO2: 0,
  walkKmCO2: 0,
  deliverySaved: 0.5,   // kg CO2 per combined delivery
};

const SUPPORTED_CITIES = [
  'Delhi', 'Mumbai', 'Kolkata', 'Chennai', 'Bangalore', 'Hyderabad',
  'Ahmedabad', 'Pune', 'Jaipur', 'Lucknow', 'Kanpur', 'Nagpur',
  'London', 'New York', 'Beijing', 'Shanghai', 'Tokyo', 'Los Angeles',
  'Paris', 'Berlin', 'Sydney', 'Toronto', 'Singapore', 'Dubai',
];

const API_TIMEOUT_MS = 8000;

module.exports = { AQI_CATEGORIES, EMISSION_FACTORS, SUPPORTED_CITIES, API_TIMEOUT_MS };
