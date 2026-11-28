require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const authRoutes      = require('./routes/auth.routes');
const aqiRoutes       = require('./routes/aqi.routes');
const assistantRoutes = require('./routes/assistant.routes');
const plannerRoutes   = require('./routes/planner.routes');
const trackerRoutes   = require('./routes/tracker.routes');
const communityRoutes = require('./routes/community.routes');
const profileRoutes   = require('./routes/profile.routes');
const { generalLimiter } = require('./middleware/rateLimit.middleware');
const { errorHandler, notFound } = require('./middleware/errorHandler.middleware');

const logger = require('./utils/logger');

const app = express();

// Security headers
app.use(helmet());

// CORS — allow frontend origin
const allowedOrigins = [
  'http://localhost:5173', // Vite default
  'http://localhost:3000',
  process.env.FRONTEND_URL,
].filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin) || origin.endsWith('.vercel.app')) {
      return callback(null, true);
    }
    return callback(null, true);
  },
  credentials: true,
}));

// Body parsing
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// Logging (dev only)
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Global rate limit
app.use(generalLimiter);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString(), env: process.env.NODE_ENV });
});

// API routes
app.use('/api/auth',      authRoutes);
app.use('/api/aqi',       aqiRoutes);
app.use('/api/assistant', assistantRoutes);
app.use('/api/planner',   plannerRoutes);
app.use('/api/tracker',   trackerRoutes);
app.use('/api/community', communityRoutes);
app.use('/api/profile',   profileRoutes);

// 404 handler
app.use(notFound);

// Centralized error handler (must be last)
app.use(errorHandler);

module.exports = app;
