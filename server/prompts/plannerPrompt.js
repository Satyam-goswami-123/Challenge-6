/**
 * Builds the prompt for generating personalized daily routines.
 */
const buildPlannerPrompt = ({ aqiData, weatherData, profile, date }) => {
  const aqiLabel = aqiData ? `${aqiData.aqi} (${aqiData.category?.label})` : 'unavailable';
  const isDemo = aqiData?.dataSource === 'demo';

  return `You are AirAware Routine Planner. Generate a personalized daily routine for this family based on current air quality and their lifestyle.

DATE: ${date || new Date().toDateString()}
AQI: ${aqiLabel}${isDemo ? ' — SAMPLE DATA, not real readings' : ''}
PM2.5: ${aqiData?.pollutants?.pm25 ?? 'unavailable'} µg/m³
Weather: ${weatherData ? `${weatherData.temperature}°C, ${weatherData.description}` : 'unavailable'}

FAMILY PROFILE:
City: ${profile.city}
Family size: ${profile.familySize} (children: ${profile.numberOfChildren})
Work schedule: ${profile.schedule?.workStart || '9AM'} to ${profile.schedule?.workEnd || '6PM'}
Health conditions: asthma=${profile.healthConditions?.asthma}, elderly=${profile.healthConditions?.elderlyMember}
Outdoor habits: ${JSON.stringify(profile.outdoorActivityHabits)}
Has air purifier: ${profile.indoorEquipment?.airPurifier}
Transport: ${(profile.transportationPreferences || []).join(', ')}

RULES:
- Do NOT recommend outdoor activities when AQI > 200
- When AQI > 150, suggest N95 mask for any outdoor activity
- Include transport alternatives with environment impact notes
- Include ventilation guidance based on outdoor AQI
- Keep recommendations practical and achievable
- Never invent air quality values

Respond ONLY with valid JSON in this exact structure:
{
  "morning": [
    { "time": "07:00", "label": "Activity name", "type": "indoor|outdoor|transport|ventilation|nutrition|other", "recommendation": "What to do", "reason": "Why" }
  ],
  "afternoon": [...],
  "evening": [...],
  "night": [...],
  "summary": "One sentence summary of the day's main guidance",
  "keyAdvice": ["Top tip 1", "Top tip 2", "Top tip 3"]
}`;
};

module.exports = { buildPlannerPrompt };
