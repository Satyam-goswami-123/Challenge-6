const request = require('supertest');
const app = require('../app');
const { generateAIResponse, getDemoResponse } = require('../services/aiService');

describe('End-to-End API Routes & AI Response Parsing Suite', () => {
  // 1. Health check endpoint
  test('GET /health returns 200 with status ok', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.timestamp).toBeDefined();
  });

  // 2. AQI Endpoint validation
  test('GET /api/aqi/Delhi returns formatted AQI, pollutants, and weather', async () => {
    const res = await request(app).get('/api/aqi/Delhi');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.aqi).toBeDefined();
    expect(res.body.data.aqi.category).toBeDefined();
    expect(res.body.data.aqi.category.label).toBeDefined();
    expect(res.body.data.weather).toBeDefined();
  });

  // 3. AQI input validation (reject city name shorter than 2 chars)
  test('GET /api/aqi/ (short city) rejects with 400', async () => {
    const res = await request(app).get('/api/aqi/a');
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  // 4. AI Assistant Endpoint
  test('POST /api/assistant/chat provides structured response for valid prompt', async () => {
    const res = await request(app)
      .post('/api/assistant/chat')
      .send({ message: 'Is it safe for children to play outside?', city: 'Delhi' });
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.response).toBeDefined();
    expect(res.body.data.response.recommendation).toBeDefined();
  });

  // 5. AI Assistant input validation
  test('POST /api/assistant/chat rejects empty message with 422', async () => {
    const res = await request(app)
      .post('/api/assistant/chat')
      .send({ message: '', city: 'Delhi' });
    expect(res.status).toBe(422);
    expect(res.body.success).toBe(false);
  });

  // 6. Community Challenges public access
  test('GET /api/community/challenges returns active challenges list', async () => {
    const res = await request(app).get('/api/community/challenges');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data.challenges)).toBe(true);
  });

  // 7. Community impact totals
  test('GET /api/tracker/community returns aggregated metrics', async () => {
    const res = await request(app).get('/api/tracker/community');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.totalCO2SavedKg).toBeDefined();
    expect(res.body.data.disclaimer).toBeDefined();
  });

  // 8. Auth input validation (reject invalid email and short password)
  test('POST /api/auth/register rejects invalid email and short password', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Test User', email: 'not-an-email', password: '123' });
    expect(res.status).toBe(422);
    expect(res.body.success).toBe(false);
    expect(res.body.details).toBeDefined();
  });

  // 9. AI Response Parsing and Fallback
  test('AI getDemoResponse handles indoor and planner contexts gracefully', () => {
    const indoorRes = getDemoResponse('indoor air purifier guidance');
    expect(indoorRes.ventilationGuidance).toBeDefined();
    expect(indoorRes.purifierGuidance).toBeDefined();
    expect(indoorRes.purifierGuidance.recommended).toBe(true);
    expect(indoorRes.dustReduction.length).toBeGreaterThan(0);

    const plannerRes = getDemoResponse('daily routine planner');
    expect(plannerRes.morning.length).toBeGreaterThan(0);
    expect(plannerRes.afternoon.length).toBeGreaterThan(0);
    expect(plannerRes.evening.length).toBeGreaterThan(0);
    expect(plannerRes.night.length).toBeGreaterThan(0);
    expect(plannerRes.summary).toBeDefined();
  });
});
