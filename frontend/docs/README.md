# RPM Platform - Remote Patient Monitoring System

## Overview

The RPM Platform is a comprehensive healthcare monitoring solution that enables healthcare providers to remotely monitor patients' vital signs and health metrics in real-time. The system provides secure, HIPAA-compliant monitoring with AI-powered alerts and predictive analytics.

## Features

### 🏥 Healthcare Provider Dashboard
- Real-time patient monitoring
- Vital signs tracking (heart rate, blood pressure, oxygen levels, temperature)
- AI-powered health alerts and predictions
- Patient management and scheduling
- Analytics and reporting

### 👤 Patient Portal
- Personal health dashboard
- Vital signs visualization
- Appointment scheduling
- Health history tracking
- Secure messaging with providers

### 📱 Mobile-Responsive Design
- Works on all devices (desktop, tablet, mobile)
- Progressive Web App (PWA) capabilities
- Offline functionality for critical features
- Touch-optimized interface

### 🔒 Security & Compliance
- HIPAA compliant data handling
- End-to-end encryption
- Multi-factor authentication
- Role-based access control
- Audit logging

## Technology Stack

### Frontend
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite 8
- **Styling**: Tailwind CSS
- **State Management**: Zustand
- **Data Fetching**: TanStack Query (React Query)
- **Routing**: React Router v6
- **Charts**: Recharts
- **Icons**: Lucide React

### Backend
- **Framework**: FastAPI (Python)
- **Database**: PostgreSQL with Redis caching
- **Authentication**: JWT with refresh tokens
- **Real-time**: WebSocket connections
- **File Storage**: AWS S3 compatible

### Infrastructure
- **Containerization**: Docker
- **Orchestration**: Docker Compose
- **Web Server**: Nginx
- **Monitoring**: Custom performance monitoring
- **CI/CD**: GitHub Actions (configurable)

## Quick Start

### Prerequisites
- Node.js 18+ 
- Python 3.11+
- Docker and Docker Compose
- PostgreSQL and Redis (or use provided Docker setup)

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/your-org/rpm-platform.git
cd rpm-platform
```

2. **Install frontend dependencies**
```bash
cd frontend
npm install
```

3. **Install backend dependencies**
```bash
cd backend
pip install -r requirements.txt
```

4. **Set up environment variables**
```bash
# Frontend
cp frontend/.env.example frontend/.env.local

# Backend
cp backend/.env.example backend/.env
```

5. **Start development servers**
```bash
# From root directory
npm run dev
```

This starts both frontend (http://localhost:5173) and backend (http://localhost:8000) servers.

### Docker Setup

For development with Docker:

```bash
docker-compose up -d
```

For production deployment:

```bash
docker-compose -f docker-compose.prod.yml up -d
```

## Architecture

### Frontend Architecture

```
src/
├── components/          # Reusable UI components
│   ├── ui/             # Base UI components
│   ├── layout/         # Layout components
│   └── forms/          # Form components
├── pages/              # Page components
├── hooks/              # Custom React hooks
├── store/              # State management
├── utils/              # Utility functions
├── services/           # API services
├── types/              # TypeScript types
└── styles/             # Global styles
```

### Key Components

- **ErrorBoundary**: Global error handling
- **ToastProvider**: User feedback notifications
- **AccessibilityProvider**: WCAG compliance features
- **PerformanceMonitor**: Web vitals tracking
- **SecurityManager**: Security utilities and validation

### Backend Architecture

```
backend/
├── app/
│   ├── api/            # API endpoints
│   ├── core/           # Core configuration
│   ├── models/         # Database models
│   ├── schemas/        # Pydantic schemas
│   ├── services/       # Business logic
│   └── utils/          # Utility functions
├── tests/              # Test suite
└── migrations/         # Database migrations
```

## API Documentation

Comprehensive API documentation is available at:
- **Interactive Docs**: http://localhost:8000/docs
- **API Reference**: [docs/API.md](./API.md)

## Development

### Code Quality

The project includes comprehensive tooling for code quality:

- **TypeScript**: Static type checking
- **ESLint**: Code linting and formatting
- **Prettier**: Code formatting
- **Husky**: Git hooks for pre-commit checks

### Testing

```bash
# Frontend tests
npm run test

# Backend tests
npm run test:backend

# E2E tests
npm run test:e2e

# Type checking
npm run type-check

# Linting
npm run lint
```

### Performance

Performance monitoring is built-in:
- Web Vitals tracking
- Bundle size analysis
- Component performance profiling
- API response time monitoring

### Security

Security features include:
- Input validation and sanitization
- XSS protection
- CSRF protection
- Rate limiting
- Security headers
- Audit logging

## Deployment

### Production Build

```bash
# Build frontend
npm run build

# Build backend Docker image
docker build -t rpm-platform-backend ./backend
```

### Environment Configuration

#### Frontend Environment Variables
```env
VITE_API_URL=http://localhost:8000/api
VITE_ENVIRONMENT=production
VITE_ENABLE_ANALYTICS=true
```

#### Backend Environment Variables
```env
DATABASE_URL=postgresql://user:pass@localhost/rpm_db
REDIS_URL=redis://localhost:6379
SECRET_KEY=your-secret-key
JWT_SECRET_KEY=your-jwt-secret
```

### Deployment Options

1. **Vercel** (Frontend only)
2. **AWS** (Full stack)
3. **DigitalOcean** (Full stack)
4. **On-premise** (Docker)

See [deployment guide](./DEPLOYMENT.md) for detailed instructions.

## Monitoring & Analytics

### Performance Monitoring
- Web Vitals (FCP, LCP, CLS, FID)
- API response times
- Error tracking
- User behavior analytics

### Health Checks
- Frontend: `/health`
- Backend: `/api/health`
- Database: Connection health
- Redis: Connection health

## Security & Compliance

### HIPAA Compliance
- Data encryption at rest and in transit
- Access controls and audit logging
- Business associate agreements
- Risk assessments

### Security Features
- Multi-factor authentication
- Role-based access control
- Session management
- Input validation
- Security headers

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines

- Follow TypeScript best practices
- Write tests for new features
- Update documentation
- Ensure accessibility compliance
- Follow security best practices

## Support

### Documentation
- [API Documentation](./API.md)
- [Deployment Guide](./DEPLOYMENT.md)
- [Security Guide](./SECURITY.md)
- [Contributing Guide](./CONTRIBUTING.md)

### Community
- GitHub Issues: Report bugs and request features
- GitHub Discussions: Community discussions
- Email: support@rpm-platform.com

### Status
- Status Page: https://status.rpm-platform.com
- Documentation: https://docs.rpm-platform.com

## License

This project is licensed under the MIT License - see the [LICENSE](../LICENSE) file for details.

## Changelog

See [CHANGELOG.md](./CHANGELOG.md) for version history and updates.

---

**Built with ❤️ for healthcare providers and patients**
