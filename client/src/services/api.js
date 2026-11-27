import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('airaware_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 — clear token and reload
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('airaware_token');
      localStorage.removeItem('airaware_user');
    }
    return Promise.reject(err);
  }
);

export default api;

// AQI & Weather
export const fetchAQI = (city) => api.get(`/aqi/${encodeURIComponent(city)}`);
export const searchCities = (query) => api.get(`/aqi/search?q=${encodeURIComponent(query)}`);

// Auth
export const register = (data) => api.post('/auth/register', data);
export const login = (data) => api.post('/auth/login', data);
export const getMe = () => api.get('/auth/me');

// Profile
export const getProfile = () => api.get('/profile');
export const updateProfile = (data) => api.put('/profile', data);
export const getIndoorGuide = () => api.get('/profile/indoor-guide');

// AI Assistant
export const chatWithAI = (message, city) => api.post('/assistant/chat', { message, city });

// Planner
export const generateRoutine = (date) => api.post('/planner/generate', { date });
export const getRoutine = (date) => api.get(`/planner${date ? `?date=${date}` : ''}`);

// Tracker
export const logActivity = (data) => api.post('/tracker/log', data);
export const getImpact = (period = 'week') => api.get(`/tracker?period=${period}`);
export const getCommunityTotal = () => api.get('/tracker/community');

// Community
export const getChallenges = () => api.get('/community/challenges');
export const joinChallenge = (id) => api.post(`/community/challenges/${id}/join`);
export const updateChallengeProgress = (id, progress) =>
  api.patch(`/community/challenges/${id}/progress`, { progress });
export const shareIdea = (id, text) => api.post(`/community/challenges/${id}/ideas`, { text });
export const getIdeas = (id) => api.get(`/community/challenges/${id}/ideas`);
