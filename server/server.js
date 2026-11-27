require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`\n🌱 AirAware server running on port ${PORT}`);
    console.log(`   Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`   Health check: http://localhost:${PORT}/health`);
    console.log(`   API base: http://localhost:${PORT}/api\n`);

    if (!process.env.WAQI_API_TOKEN || process.env.WAQI_API_TOKEN === 'your_waqi_token_here') {
      console.warn('   ⚠️  WAQI_API_TOKEN not set — running in demo mode for AQI data.');
    }
    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your_gemini_api_key_here') {
      console.warn('   ⚠️  GEMINI_API_KEY not set — AI features running in demo mode.');
    }
  });
};

startServer();
