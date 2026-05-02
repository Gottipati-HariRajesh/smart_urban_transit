# Smart Urban Transit — React Frontend

A modern React dashboard to replace the Streamlit UI, built with:
- **React 18 + Vite** — fast development server and builds
- **React Router v6** — multi-page navigation
- **Recharts** — interactive charts
- **Vanilla CSS with CSS variables** — no framework, full control

## Pages

| Route | Description |
|---|---|
| `/` | Home — hero, stats, features overview |
| `/predict` | Traffic delay predictor with live API call |
| `/analytics` | Charts: hourly patterns, daily averages, model comparison |
| `/about` | Project info, tech stack, timeline |

## Setup

### 1. Install Node.js
Download from https://nodejs.org/ (v18+ recommended)

### 2. Install dependencies
```bash
cd smart-urban-transit-frontend
npm install
```

### 3. Configure API URL (optional)
```bash
cp .env.example .env
# Edit .env and set VITE_API_URL=http://localhost:8000
```

### 4. Start development server
```bash
npm run dev
# Opens at http://localhost:3000
```

### 5. Make sure your FastAPI backend is running
```bash
# In a separate terminal, from your project root:
cd api
python main.py
# Runs at http://localhost:8000
```

## Build for production
```bash
npm run build
# Output in dist/ folder
```

## Notes
- If the API is offline, the Predict page shows a **demo prediction** automatically.
- The Analytics page uses **mock data** — when you have real `data/processed/traffic_features.csv`,
  add a `/historical` endpoint to your FastAPI and update `src/utils/api.js` to fetch it.
- The proxy in `vite.config.js` forwards `/api/*` requests to `localhost:8000` during development.
