/**
 * Builds the prompt for indoor air quality guide generation.
 */
const buildIndoorGuidePrompt = ({ aqiData, profile }) => {
  const aqi = aqiData?.aqi ?? 'unavailable';
  return `You are AirAware Indoor Air Quality Advisor. Provide specific, practical indoor air quality recommendations.

OUTDOOR AQI: ${aqi}${aqiData?.dataSource === 'demo' ? ' (SAMPLE DATA)' : ''}
FAMILY: ${profile?.familySize || 1} people, ${profile?.numberOfChildren || 0} children
HEALTH: asthma=${profile?.healthConditions?.asthma || false}, elderly=${profile?.healthConditions?.elderlyMember || false}
EQUIPMENT: Air purifier=${profile?.indoorEquipment?.airPurifier || false} (${profile?.indoorEquipment?.airPurifierType || 'none'}), AC=${profile?.indoorEquipment?.acUnit || false}

STRICT RULES:
- Do NOT claim indoor plants meaningfully purify room air (not scientifically proven for meaningful PM2.5 reduction)
- Do NOT make unsupported health claims
- Include budget-friendly options for each recommendation
- Recommend HEPA air purifiers over ionizers when relevant
- Provide ventilation advice based on outdoor AQI (open windows only when outdoor AQI is Good/Moderate)

Respond ONLY with valid JSON:
{
  "ventilationGuidance": { "advice": "...", "openWindows": true|false, "reason": "..." },
  "purifierGuidance": { "recommended": true|false, "type": "HEPA recommended", "placement": "...", "budgetOption": "..." },
  "dustReduction": ["Tip 1", "Tip 2"],
  "kitchenPractices": ["Tip 1", "Tip 2"],
  "combustionAvoidance": ["Tip 1", "Tip 2"],
  "budgetFriendlyTips": ["Affordable tip 1", "Affordable tip 2", "Affordable tip 3"],
  "summary": "Overall indoor air quality status and priority action"
}`;
};

module.exports = { buildIndoorGuidePrompt };
