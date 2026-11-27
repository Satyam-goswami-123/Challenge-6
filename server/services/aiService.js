const { GoogleGenerativeAI } = require('@google/generative-ai');
const { aiCache, get, set } = require('./cacheService');

let geminiClient = null;

const getGeminiClient = () => {
  if (!geminiClient && process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'your_gemini_api_key_here') {
    geminiClient = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  }
  return geminiClient;
};

/**
 * Calls Gemini to generate a structured JSON response.
 * Falls back to a safe static response when API unavailable.
 */
const generateAIResponse = async (systemPrompt, userMessage, cacheKey = null) => {
  if (cacheKey) {
    const cached = get(aiCache, cacheKey);
    if (cached) return { ...cached, cached: true };
  }

  const client = getGeminiClient();
  if (!client) {
    console.warn('[AI] No Gemini API key configured — returning demo response.');
    return getDemoResponse(userMessage);
  }

  try {
    const model = client.getGenerativeModel({
      model: 'gemini-1.5-flash',
      generationConfig: {
        responseMimeType: 'application/json',
        temperature: 0.7,
        maxOutputTokens: 1024,
      },
      systemInstruction: systemPrompt,
    });

    const result = await model.generateContent(userMessage);
    const rawText = result.response.text();

    let parsed;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      // If JSON parse fails, wrap in conversationalReply
      parsed = { conversationalReply: rawText, recommendation: rawText };
    }

    const response = { ...parsed, aiProvider: 'gemini', cached: false };
    if (cacheKey) set(aiCache, cacheKey, response);
    return response;

  } catch (err) {
    console.error('[AI] Gemini error:', err.message);
    if (err.message?.includes('quota') || err.message?.includes('rate')) {
      return getDemoResponse(userMessage, 'AI quota exceeded. Please try again shortly.');
    }
    return getDemoResponse(userMessage, 'AI service temporarily unavailable.');
  }
};

const getDemoResponse = (userMessage = '', notice = null) => {
  const isIndoor = typeof userMessage === 'string' && userMessage.toLowerCase().includes('indoor');
  const isPlanner = typeof userMessage === 'string' && (userMessage.toLowerCase().includes('routine') || userMessage.toLowerCase().includes('planner'));

  if (isIndoor) {
    return {
      summary: 'Outdoor air quality is currently elevated. Focus on keeping indoor air clean using sealed ventilation and HEPA filtration.',
      ventilationGuidance: {
        advice: 'Keep windows and external balcony doors closed, especially during early morning and late evening rush hours.',
        openWindows: false,
        reason: 'Outdoor particulate levels (PM2.5/PM10) exceed recommended health thresholds for natural ventilation.',
      },
      purifierGuidance: {
        recommended: true,
        type: 'True HEPA (H13 rated) filter',
        placement: 'Center of primary living room or bedroom, elevated 1-2 feet off the ground and away from walls.',
        budgetOption: 'DIY box fan fitted with a MERV-13 air filter for an affordable, high-efficiency particle trap.',
      },
      dustReduction: [
        'Use damp microfibre cloths instead of dry dusting to capture fine particulates.',
        'Vacuum with a HEPA-sealed vacuum cleaner twice weekly.',
        'Remove outdoor footwear at the entrance doorway.',
      ],
      kitchenPractices: [
        'Always run the kitchen exhaust fan on high while cooking.',
        'Cover pots and pans when frying or searing to minimize oil vapor suspension.',
      ],
      combustionAvoidance: [
        'Strictly avoid burning incense sticks (agarbatti), candles, or indoor open flames.',
        'Never permit indoor cigarette smoking under any circumstance.',
      ],
      budgetFriendlyTips: [
        'Install weather-stripping foam tape on doors and windows to stop smog seepage.',
        'Run existing ceiling fans on lowest speed to avoid kicking up settled floor dust.',
        'Wipe pet coats with a damp towel after they return from outside.',
      ],
      aiProvider: 'demo',
      demoNotice: notice || 'Displaying evidence-based indoor air quality guidelines (Demo Mode).',
      cached: false,
    };
  }

  if (isPlanner) {
    return {
      morning: [
        { time: '07:00', label: 'Morning Indoor Workout', type: 'indoor', recommendation: 'Yoga or bodyweight workout indoors; keep windows closed.', reason: 'Outdoor PM2.5 peaks in early morning hours.' },
        { time: '08:30', label: 'Commute Planning', type: 'transport', recommendation: 'Opt for metro or carpool; wear N95 mask during outdoor transit.', reason: 'Peak traffic pollution.' }
      ],
      afternoon: [
        { time: '13:00', label: 'Indoor Hydration & Lunch', type: 'nutrition', recommendation: 'Stay hydrated and consume antioxidant-rich foods (vitamin C, ginger tea).', reason: 'Supports respiratory barrier.' },
        { time: '15:30', label: 'Workday Check', type: 'indoor', recommendation: 'Ensure workspace air conditioning is set to recirculate mode.', reason: 'Prevents drawing in polluted outside air.' }
      ],
      evening: [
        { time: '18:30', label: 'Return Commute', type: 'transport', recommendation: 'Wear N95 mask; close car windows on recirculate.', reason: 'Evening thermal inversion traps exhaust fumes.' }
      ],
      night: [
        { time: '21:30', label: 'Bedroom Air Purification', type: 'ventilation', recommendation: 'Seal room doors and run HEPA air purifier on quiet night mode.', reason: 'Provides clean air for respiratory recovery during sleep.' }
      ],
      summary: 'Prioritize indoor activities and keep purifiers running during high pollution hours.',
      keyAdvice: ['Avoid morning outdoor workouts', 'Wear N95 if commuting', 'Run air purifier in bedrooms'],
      aiProvider: 'demo',
      demoNotice: notice || 'Generated smart routine based on current AQI precautions (Demo Mode).',
      cached: false,
    };
  }

  return {
    recommendation: 'Based on current air quality conditions, taking standard precautions is advisable.',
    reason: 'Air quality data indicates potential pollution exposure.',
    howTo: [
      'Limit prolonged outdoor activities.',
      'Wear an N95 mask if going outside.',
      'Keep windows closed during peak pollution hours.',
      'Run air purifier if available.',
    ],
    benefit: 'Reduces your exposure to harmful particulate matter.',
    limitations: 'Individual sensitivity varies. Consult a doctor for health concerns.',
    severity: 'moderate',
    conversationalReply: 'Based on current air quality conditions in your area, I recommend limiting outdoor exposure during peak traffic hours, wearing an N95 mask outside, and keeping windows closed with your air purifier running. These practical precautions help protect your respiratory health.',
    aiProvider: 'demo',
    demoNotice: notice || 'AI recommendations are in demo mode. Configure GEMINI_API_KEY for personalized responses.',
    cached: false,
  };
};

module.exports = { generateAIResponse, getDemoResponse };
