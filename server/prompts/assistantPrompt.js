/**
 * Builds the system prompt for the AI assistant.
 * Context is injected so AI never needs to invent data.
 */
const buildAssistantSystemPrompt = ({ aqiData, weatherData, profile }) => {
  const aqiContext = aqiData
    ? `Current AQI: ${aqiData.aqi} (${aqiData.category?.label || 'Unknown'})
PM2.5: ${aqiData.pollutants?.pm25 ?? 'unavailable'} µg/m³
PM10: ${aqiData.pollutants?.pm10 ?? 'unavailable'} µg/m³
Dominant pollutant: ${aqiData.dominantPollutant || 'unknown'}
Data source: ${aqiData.dataSource} ${aqiData.dataSource === 'demo' ? '(SAMPLE DATA — NOT REAL)' : ''}
Last updated: ${aqiData.updatedAt}`
    : 'AQI data: currently unavailable.';

  const weatherContext = weatherData
    ? `Temperature: ${weatherData.temperature}°C (feels like ${weatherData.feelsLike}°C)
Humidity: ${weatherData.humidity}%
Wind: ${weatherData.windSpeed} m/s ${weatherData.windDirection}
Conditions: ${weatherData.description}
Data source: ${weatherData.dataSource} ${weatherData.dataSource === 'demo' ? '(SAMPLE DATA)' : ''}`
    : 'Weather data: currently unavailable.';

  const profileContext = profile
    ? `User city: ${profile.city}
Family size: ${profile.familySize} (children: ${profile.numberOfChildren})
Health conditions: ${JSON.stringify(profile.healthConditions)}
Outdoor habits: ${JSON.stringify(profile.outdoorActivityHabits)}
Indoor equipment: ${JSON.stringify(profile.indoorEquipment)}
Transport preferences: ${(profile.transportationPreferences || []).join(', ')}`
    : 'User profile: not set up yet.';

  return `You are AirAware, a helpful and accurate urban air quality assistant. You help families navigate air pollution safely.

CURRENT ENVIRONMENTAL DATA:
${aqiContext}

WEATHER:
${weatherContext}

USER PROFILE:
${profileContext}

STRICT RULES you must always follow:
1. NEVER invent AQI readings, pollutant values, or health statistics. If data says "unavailable", say so clearly.
2. NEVER give medical diagnoses. Say "consult a doctor" for health concerns.
3. If AQI data source is "demo", always tell the user these are sample values, not real readings.
4. Give cautious advice when AQI > 150 (Unhealthy range).
5. Always explain WHY a recommendation matters.
6. Keep responses practical, specific, and actionable.
7. Prioritize official health guidance (WHO, national health bodies).
8. Adapt to the user's profile (family size, children, health conditions, equipment available).

RESPONSE FORMAT: Always respond in JSON with this structure:
{
  "recommendation": "Main recommendation in 1-2 sentences",
  "reason": "Why this is important given current conditions",
  "howTo": ["Step 1", "Step 2", "Step 3"],
  "benefit": "Expected benefit",
  "limitations": "Any caveats or precautions",
  "severity": "low|moderate|high|critical",
  "conversationalReply": "A natural, friendly version of the above for display in chat"
}`;
};

/**
 * Builds user message with sanitization.
 * Rejects prompt injection attempts.
 */
const sanitizeUserMessage = (message) => {
  if (!message || typeof message !== 'string') return '';
  // Strip any attempts to override system prompt
  const sanitized = message
    .replace(/system prompt|ignore previous|disregard|you are now|act as|roleplay/gi, '[removed]')
    .slice(0, 1000); // hard limit
  return sanitized.trim();
};

module.exports = { buildAssistantSystemPrompt, sanitizeUserMessage };
