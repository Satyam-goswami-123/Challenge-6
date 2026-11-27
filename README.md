# AirAware – Urban Air Quality Assistant

> GenAI-powered web application that helps families navigate urban air pollution through real-time AQI data, personalized AI recommendations, and actionable daily guidance.

---

## Features

| Feature | Description |
|---------|-------------|
| 🌬️ Air Quality Dashboard | Real-time AQI, PM2.5, PM10, weather, and health precautions |
| 🤖 AI Assistant | Conversational GenAI assistant aware of current AQI + user profile |
| 📋 Daily Routine Planner | AI-generated morning/afternoon/evening/night routines |
| 🏠 Indoor Air Quality Guide | Evidence-based HEPA, ventilation, and dust reduction advice |
| 🚲 Sustainable Alternatives | Transport and habit alternatives with CO₂ impact |
| 📊 Impact Tracker | Log activities, track estimated CO₂ saved with transparent formulas |
| 👥 Community Challenges | Join challenges, track collective progress, share ideas |
| 👤 Family Profile | Personalize for family size, health conditions, equipment |

---

## Tech Stack

**Frontend:** React 18 + Vite, React Router, Recharts, Lucide Icons, CSS3

**Backend:** Node.js, Express.js, Mongoose, JWT, bcryptjs

**Database:** MongoDB

**AI:** Google Gemini 1.5 Flash (structured JSON output)

**External APIs:** WAQI (air quality), OpenWeatherMap (weather)

**Security:** Helmet, CORS, express-rate-limit, express-validator, input sanitization

---

## Project Structure

```
promtwar_06/
├── client/              # React + Vite frontend
│   └── src/
│       ├── pages/       # 10 route-level pages
│       ├── components/  # Reusable UI components
│       ├── context/     # AuthContext, AQIContext
│       ├── services/    # API client (axios)
│       ├── utils/       # AQI helpers, formatters
│       └── styles/      # Global CSS design system
└── server/              # Node.js + Express backend
    ├── config/          # DB connection, constants
    ├── models/          # Mongoose schemas
    ├── routes/          # Express routers
    ├── controllers/     # Route handlers
    ├── services/        # AQI, weather, AI, cache services
    ├── middleware/       # Auth, rate limit, validation, error handling
    ├── prompts/         # AI prompt templates (separated)
    ├── utils/           # AQI helpers, response formatter, CO₂ calculator
    ├── tests/           # Jest unit tests
    └── scripts/         # DB seed scripts
```

---

## Setup Instructions

### Prerequisites

- Node.js 18+ and npm
- MongoDB (local or MongoDB Atlas)
- API keys (see below)

### 1. Clone & Install

```bash
# Install backend dependencies
cd server
npm install

# Install frontend dependencies
cd ../client
npm install
```

### 2. Configure Environment Variables

```bash
cd server
cp .env.example .env
```

Edit `server/.env` with your keys:

| Variable | Where to Get | Required |
|----------|-------------|----------|
| `MONGODB_URI` | Local MongoDB or Atlas | Yes |
| `JWT_SECRET` | Random string (32+ chars) | Yes |
| `WAQI_API_TOKEN` | [aqicn.org/data-platform/token](https://aqicn.org/data-platform/token/) — Free | Recommended |
| `OPENWEATHER_API_KEY` | [openweathermap.org/api](https://openweathermap.org/api) — Free tier | Recommended |
| `GEMINI_API_KEY` | [aistudio.google.com](https://aistudio.google.com/app/apikey) — Free | For AI features |

> **Demo Mode:** If API keys are not configured, the app runs in demo mode with clearly labeled sample data. All features are functional — AI responses, AQI data, and weather will show demo notices.

### 3. Seed Community Challenges (optional)

```bash
cd server
node scripts/seedChallenges.js
```

### 4. Start the Application

**Terminal 1 — Backend:**
```bash
cd server
npm run dev
# Server starts on http://localhost:5000
```

**Terminal 2 — Frontend:**
```bash
cd client
npm run dev
# Frontend starts on http://localhost:5173
```

Open [http://localhost:5173](http://localhost:5173)

---

## API Documentation

All responses follow the format:
```json
{
  "success": true,
  "message": "...",
  "data": { ... },
  "timestamp": "2026-11-27T..."
}
```

### AQI & Weather
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/aqi/:city` | Optional | AQI + weather for city |
| GET | `/api/aqi/search?q=query` | Optional | Search cities |

### Authentication
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | None | Create account |
| POST | `/api/auth/login` | None | Log in |
| GET | `/api/auth/me` | Bearer | Get current user |

### AI Assistant
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/assistant/chat` | Optional | Send message, get AI response |

**Body:** `{ "message": "Is it safe to walk today?", "city": "Delhi" }`

### Daily Planner
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/planner/generate` | Required | Generate AI routine |
| GET | `/api/planner?date=...` | Required | Get saved routine |

### Impact Tracker
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/tracker/log` | Required | Log activity |
| GET | `/api/tracker?period=week` | Required | Get impact summary |
| GET | `/api/tracker/community` | None | Community totals |

**Activity types:** `car_avoided`, `bus_used`, `metro_used`, `cycling`, `walking`, `carpooling`, `combined_delivery`, `wfh`, `other`

### Profile
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/profile` | Required | Get profile |
| PUT | `/api/profile` | Required | Update profile |
| GET | `/api/profile/indoor-guide` | Required | AI indoor guide |

### Community
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/community/challenges` | None | List challenges |
| POST | `/api/community/challenges/:id/join` | Required | Join challenge |
| PATCH | `/api/community/challenges/:id/progress` | Required | Update progress |
| POST | `/api/community/challenges/:id/ideas` | Required | Share idea |
| GET | `/api/community/challenges/:id/ideas` | None | Get ideas |

---

## Running Tests

```bash
cd server
npm test
```

**31 unit tests** cover:
- AQI category mapping (all 6 categories, edge cases)
- CO₂ emission calculations (all activity types)
- AI prompt sanitization (injection prevention)

---

## Security Notes

- API keys are **never** exposed to the frontend — all external API calls go through the backend
- JWT tokens are verified on every protected request
- Input validation on all endpoints (express-validator)
- Rate limiting: 100 req/15min general; 20 req/15min for AI; 10 req/hour for auth
- Prompt injection protection in AI assistant
- Passwords hashed with bcryptjs (salt rounds: 12)
- Safe error messages — no stack traces in production
- CORS restricted to configured frontend origin

---

## Implemented Features

- [x] Landing page with feature overview
- [x] Real-time AQI dashboard (WAQI API + demo mode)
- [x] Weather integration (OpenWeatherMap)
- [x] AQI category with health explanations
- [x] Practical precautions based on AQI level
- [x] Pollutant breakdown (PM2.5, PM10, O3, NO2, SO2, CO)
- [x] AI conversational assistant (Gemini + demo fallback)
- [x] Suggested questions in AI chat
- [x] Daily routine planner (AI-generated, 4 time slots)
- [x] Indoor air quality guide (AI-powered, evidence-based)
- [x] Sustainable alternatives page with AQI-aware filtering
- [x] Environmental impact tracker with CO₂ estimates
- [x] Transparent calculation formulas
- [x] Community challenges with progress bars
- [x] Share ideas in community
- [x] Family profile setup
- [x] User authentication (register/login)
- [x] 10-minute AQI caching
- [x] Demo mode when APIs unavailable
- [x] Responsive design (desktop/tablet/mobile)
- [x] Semantic HTML + keyboard navigation
- [x] Meaningful error/loading/empty states
- [x] 31 passing unit tests

## Pending / Enhancement Opportunities

- [ ] Hindi language support (i18n framework)
- [ ] AQI history/trend charts (requires paid API tier)
- [ ] Push notifications for AQI threshold alerts
- [ ] Social sharing of achievements
- [ ] OpenAI GPT-4o-mini fallback when Gemini unavailable
- [ ] E2E tests (Playwright)
- [ ] Docker Compose for one-command setup
- [ ] MongoDB Atlas deployment guide
