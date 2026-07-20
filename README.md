# 🏥 MediPulse — Remote Patient Monitoring Platform

> AI-powered real-time vitals monitoring for healthcare providers  
> **Built at ₹0 cost** with free-tier cloud services

## 🚀 Live Demo
[medipulse.vercel.app](https://medipulse.vercel.app) _(add after deployment)_

## 📸 Tech Stack
| Layer      | Technology                          | Cost   |
|------------|-------------------------------------|--------|
| Frontend   | React 18 + Vite + Tailwind CSS      | Free   |
| Backend    | FastAPI (Python)                    | Free   |
| Database   | Supabase (PostgreSQL)               | Free   |
| Auth       | Firebase Auth / Supabase Auth       | Free   |
| Realtime   | Supabase Realtime WebSockets        | Free   |
| AI Engine  | Groq API (Llama 3)                  | Free   |
| Deploy     | Vercel (FE) + Render.com (API)      | Free   |
| Monitoring | Sentry (Error Tracking)             | Free   |
| **Total**  |                                     | **₹0** |

## ⚙️ Local Setup (Windsurf / VS Code)

### Prerequisites
- Node.js 18+ 
- Python 3.8+
- Git

### 1. Clone & install
```bash
git clone <your-repo>
cd rpm-platform
npm install:all
```

### 2. Set up Firebase (for phone auth)
1. Go to [firebase.google.com](https://firebase.google.com) → New Project (free)
2. Enable Authentication → Phone sign-in
3. Copy your Firebase config (API key, Auth domain, Project ID, etc.)

### 3. Set up Supabase (for database & realtime)
1. Go to [supabase.com](https://supabase.com) → New Project (free)
2. Open SQL Editor → paste `supabase_schema.sql` → Run
3. Copy your Project URL + anon key

### 4. Environment variables
Create `.env.local` in frontend directory:
```bash
# Firebase Configuration
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_bucket.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
VITE_FIREBASE_MEASUREMENT_ID=your_measurement_id

# Supabase Configuration
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_USE_SUPABASE=true

# Sentry (Optional - for production error tracking)
VITE_SENTRY_DSN=your_sentry_dsn

# Backend API
VITE_API_BASE_URL=http://localhost:8000
```

### 5. Run development servers
```bash
# Run both frontend and backend
npm run dev

# Or run separately
npm run frontend  # → http://localhost:5173
npm run backend   # → http://localhost:8000
```

### 6. Access API Documentation
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

### 7. Run tests
```bash
# Frontend unit tests
npm run test:unit

# Frontend E2E tests
npm run test:e2e

# Backend tests
cd backend
python -m pytest
```

### 8. Seed demo data
```bash
cd scripts
pip install python-dotenv supabase
python seed_vitals.py
```

## 📁 Project Structure
```
rpm-platform/
├── frontend/
│   ├── src/
│   │   ├── components/     # UI, dashboard, patients, alerts, auth, layout
│   │   ├── pages/          # Route-level pages (lazy loaded)
│   │   ├── hooks/          # usePatients, useVitals, useAlerts
│   │   ├── services/       # Supabase API calls
│   │   ├── store/          # Zustand state (auth, ui)
│   │   ├── types/          # TypeScript interfaces
│   │   ├── lib/            # utils, constants, supabase client, firebase
│   │   ├── tests/          # Unit tests
│   │   └── sentry.ts       # Error tracking configuration
│   ├── package.json
│   └── vite.config.ts
├── backend/
│   └── app/
│       ├── api/v1/         # FastAPI route handlers
│       ├── core/           # config, security, firebase
│       ├── db/             # Supabase client
│       ├── services/       # business logic
│       └── main.py         # FastAPI application entry point
├── scripts/                # seed_vitals.py
├── supabase_schema.sql     # Run in Supabase SQL Editor
└── package.json            # Root package.json with scripts
```

## 🔒 Security Features
- Firebase phone authentication with reCAPTCHA
- JWT token verification on protected endpoints
- Rate limiting on public endpoints (slowapi)
- Security headers middleware
- CORS configuration
- IP blocking for malicious requests

## � Monitoring & Error Tracking
- **Frontend**: Sentry integration for error tracking and performance monitoring
- **Backend**: Built-in metrics collection and health checks
- **API**: Swagger/OpenAPI documentation for all endpoints
- **Logging**: Structured logging with log levels

## 🧪 Testing
- **Unit Tests**: Vitest for frontend auth functions
- **E2E Tests**: Playwright for critical user flows
- **API Tests**: pytest for backend endpoints

## �🗓️ Build Roadmap
| Day | Focus |
|-----|-------|
| ✅ 1 | Architecture, packages, design system |
| ✅ 2 | Supabase schema + FastAPI backend |
| ✅ 3 | Real-time dashboard + vitals charts |
| ✅ 4 | AI alerts + patient management |
| ✅ 5 | Auth + role-based access |
| ✅ 6 | Portfolio UI (screenshot recreation) |
| ✅ 7 | Deploy + seed data + demo |
| ✅ 8 | Code cleanup, duplicate removal, bug fixes |
| ✅ 9 | Security hardening, monitoring, testing |
| ✅ 10 | Documentation, performance optimization |

## 🚀 Deployment

### Frontend (Vercel)
```bash
npm run deploy:frontend
```

### Backend (Render.com)
1. Connect your GitHub repository to Render.com
2. Set environment variables in Render dashboard
3. Deploy automatically on push to main branch

### Environment Variables for Production
- Set all Firebase and Supabase credentials
- Enable Sentry DSN for error tracking
- Configure CORS for production domains
- Set up proper rate limits

## 🐛 Troubleshooting

### Firebase Authentication Issues
- Ensure Firebase project is created and phone auth is enabled
- Verify reCAPTCHA is configured for your domain
- Check Firebase console for authentication logs

### Supabase Connection Issues
- Verify Supabase project URL and anon key are correct
- Check Row Level Security (RLS) policies in Supabase
- Ensure database schema is properly created

### Build Errors
- Run `npm run type-check` to check TypeScript errors
- Run `npm run lint:fix` to auto-fix linting issues
- Clear node_modules and reinstall: `rm -rf node_modules && npm install`

## 📝 License
MIT License - feel free to use for your projects
