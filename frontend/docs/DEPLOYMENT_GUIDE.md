# RPM Platform - Complete Deployment Guide

## Table of Contents
1. [Overview](#overview)
2. [Prerequisites](#prerequisites)
3. [Environment Setup](#environment-setup)
4. [Local Development](#local-development)
5. [Staging Deployment](#staging-deployment)
6. [Production Deployment](#production-deployment)
7. [Monitoring and Maintenance](#monitoring-and-maintenance)
8. [Troubleshooting](#troubleshooting)
9. [Security Considerations](#security-considerations)
10. [Appendix](#appendix)

## Overview

The RPM Platform is a comprehensive healthcare monitoring system with both frontend and backend components. This guide covers the complete deployment process from local development to production.

### System Components
- **Frontend**: React 18 + TypeScript + Vite
- **Backend**: FastAPI (Python) + PostgreSQL + Redis
- **Infrastructure**: Docker + Nginx + SSL
- **Monitoring**: Custom monitoring system
- **Database**: PostgreSQL with optimizations

## Prerequisites

### System Requirements
- **CPU**: 4 cores minimum, 8 cores recommended
- **Memory**: 8GB minimum, 16GB recommended
- **Storage**: 100GB minimum, 500GB recommended
- **Network**: 1Gbps connection recommended

### Software Requirements
- **Node.js**: 18.x or higher
- **Python**: 3.11 or higher
- **Docker**: 20.x or higher
- **Docker Compose**: 2.x or higher
- **Git**: 2.x or higher
- **SSL Certificate**: For production deployment

### Domain and DNS
- **Domain Name**: rpm-platform.com (or your domain)
- **DNS Records**: A records for frontend and backend
- **SSL Certificate**: Valid certificate for HTTPS

## Environment Setup

### 1. Clone Repository
```bash
git clone https://github.com/your-org/rpm-platform.git
cd rpm-platform
```

### 2. Environment Variables
```bash
# Copy environment templates
cp frontend/.env.example frontend/.env.local
cp backend/.env.example backend/.env
```

### 3. Install Dependencies
```bash
# Frontend dependencies
cd frontend
npm install

# Backend dependencies
cd ../backend
pip install -r requirements.txt
```

### 4. Database Setup
```bash
# Create database
createdb rpm_platform

# Run migrations
cd backend
alembic upgrade head
```

## Local Development

### Start Development Servers
```bash
# From root directory
npm run dev
```

This starts:
- Frontend: http://localhost:5173
- Backend: http://localhost:8000
- Database: localhost:5432
- Redis: localhost:6379

### Development Scripts
```bash
# Frontend development
cd frontend
npm run dev          # Start dev server
npm run test         # Run tests
npm run build        # Build for production
npm run lint         # Run linter

# Backend development
cd backend
python -m uvicorn main:app --reload  # Start dev server
pytest                          # Run tests
alembic upgrade head              # Run migrations
```

### Development Configuration
```bash
# frontend/.env.local
VITE_API_URL=http://localhost:8000/api
VITE_ENVIRONMENT=development
VITE_ENABLE_ANALYTICS=false

# backend/.env
DATABASE_URL=postgresql://user:pass@localhost/rpm_platform
REDIS_URL=redis://localhost:6379
SECRET_KEY=dev-secret-key
JWT_SECRET_KEY=dev-jwt-secret
```

## Staging Deployment

### 1. Prepare Staging Environment
```bash
# Create staging directory
mkdir -p staging
cd staging

# Clone repository
git clone https://github.com/your-org/rpm-platform.git .
```

### 2. Configure Staging
```bash
# Frontend staging config
cp frontend/.env.example frontend/.env.staging

# Backend staging config
cp backend/.env.example backend/.env.staging
```

### 3. Staging Environment Variables
```bash
# frontend/.env.staging
VITE_API_URL=https://staging-api.rpm-platform.com/api
VITE_ENVIRONMENT=staging
VITE_ENABLE_ANALYTICS=true

# backend/.env.staging
DATABASE_URL=postgresql://user:pass@staging-db.rpm-platform.com/rpm_staging
REDIS_URL=redis://staging-redis.rpm-platform.com:6379
SECRET_KEY=staging-secret-key
JWT_SECRET_KEY=staging-jwt-secret
```

### 4. Build and Deploy
```bash
# Build frontend
cd frontend
npm ci --production
npm run build

# Build backend
cd ../backend
pip install -r requirements.txt

# Deploy with Docker Compose
docker-compose -f docker-compose.staging.yml up -d
```

### 5. Verify Staging Deployment
```bash
# Check health endpoints
curl -f https://staging.rpm-platform.com/health
curl -f https://staging-api.rpm-platform.com/health

# Run smoke tests
npm run test:staging
```

## Production Deployment

### 1. Production Environment Setup
```bash
# Create production directory
mkdir -p production
cd production

# Clone repository
git clone https://github.com/your-org/rpm-platform.git .
git checkout main
```

### 2. SSL Configuration
```bash
# Create SSL directory
mkdir -p ssl

# Copy SSL certificates
cp /path/to/ssl/cert.pem ssl/
cp /path/to/ssl/key.pem ssl/

# Set permissions
chmod 600 ssl/*
```

### 3. Production Environment Variables
```bash
# frontend/.env.production
VITE_API_URL=https://api.rpm-platform.com/api
VITE_ENVIRONMENT=production
VITE_ENABLE_ANALYTICS=true
VITE_MONITORING_ENDPOINT=https://monitoring.rpm-platform.com
VITE_MONITORING_API_KEY=prod-monitoring-key

# backend/.env.production
DATABASE_URL=postgresql://user:pass@prod-db.rpm-platform.com/rpm_production
REDIS_URL=redis://prod-redis.rpm-platform.com:6379
SECRET_KEY=prod-secret-key
JWT_SECRET_KEY=prod-jwt-secret
ENCRYPTION_KEY=prod-encryption-key
```

### 4. Production Build
```bash
# Build frontend
cd frontend
npm ci --production
npm run build

# Build backend
cd ../backend
pip install -r requirements.txt

# Run tests
npm run test
pytest
```

### 5. Production Deployment
```bash
# Deploy with Docker Compose
docker-compose -f docker-compose.prod.yml up -d

# Verify deployment
curl -f https://rpm-platform.com/health
curl -f https://api.rpm-platform.com/health
```

### 6. Post-Deployment Verification
```bash
# Run smoke tests
npm run test:smoke

# Run performance tests
npm run test:performance

# Run security tests
npm run test:security

# Verify monitoring
curl -f https://monitoring.rpm-platform.com/health
```

## Monitoring and Maintenance

### Monitoring Setup
```bash
# Initialize monitoring
cd utils
node setup-monitoring.js

# Configure alerts
node configure-alerts.js

# Start monitoring service
npm run monitoring:start
```

### Health Checks
```bash
# System health check
curl https://rpm-platform.com/health

# Database health check
curl https://api.rpm-platform.com/health/database

# Application health check
curl https://api.rpm-platform.com/health/application
```

### Log Management
```bash
# View application logs
docker-compose logs -f frontend
docker-compose logs -f backend

# View nginx logs
docker-compose logs -f nginx

# View database logs
docker-compose logs -f postgres
```

### Backup Procedures
```bash
# Database backup
pg_dump rpm_production | gzip > backup_$(date +%Y%m%d).sql.gz

# Application backup
tar -czf app_backup_$(date +%Y%m%d).tar.gz /opt/rpm-platform

# Automated backup (cron)
0 2 * * * /opt/rpm-platform/scripts/backup.sh
```

### Maintenance Tasks
```bash
# Daily maintenance
./scripts/daily-maintenance.sh

# Weekly maintenance
./scripts/weekly-maintenance.sh

# Monthly maintenance
./scripts/monthly-maintenance.sh
```

## Troubleshooting

### Common Issues

#### Frontend Issues
**Problem**: 404 errors on SPA routes
```
Solution: Ensure nginx is configured for SPA routing
location / {
    try_files $uri $uri/ /index.html;
}
```

**Problem**: CORS errors
```
Solution: Configure CORS in backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://rpm-platform.com"],
    allow_credentials=True,
)
```

**Problem**: Slow loading
```
Solution: Check CDN configuration and enable compression
gzip on;
gzip_types text/plain text/css application/json application/javascript;
```

#### Backend Issues
**Problem**: Database connection errors
```
Solution: Check database connection pool settings
pool_size = 20
max_overflow = 30
pool_timeout = 30
```

**Problem**: Redis connection errors
```
Solution: Verify Redis configuration and network connectivity
redis-cli ping
```

**Problem**: Memory leaks
```
Solution: Monitor memory usage and restart services
docker-compose restart backend
```

#### Database Issues
**Problem**: Slow queries
```
Solution: Analyze and optimize slow queries
SELECT * FROM pg_stat_statements ORDER BY mean_time DESC LIMIT 10;
```

**Problem**: Connection pool exhaustion
```
Solution: Increase pool size or optimize queries
max_connections = 200
```

### Emergency Procedures

#### System Outage
```bash
# Check service status
docker-compose ps

# Restart services
docker-compose restart

# Check logs
docker-compose logs -f

# Verify health
curl -f https://rpm-platform.com/health
```

#### Database Issues
```bash
# Check database status
docker-compose exec postgres pg_isready

# Restart database
docker-compose restart postgres

# Check connections
docker-compose exec postgres psql -U postgres -c "SELECT count(*) FROM pg_stat_activity;"
```

#### Security Incidents
```bash
# Check for unauthorized access
docker-compose logs | grep "auth"

# Block suspicious IPs
iptables -A INPUT -s <suspicious_ip> -j DROP

# Rotate secrets
./scripts/rotate-secrets.sh
```

## Security Considerations

### SSL/TLS Configuration
```nginx
ssl_protocols TLSv1.2 TLSv1.3;
ssl_ciphers ECDHE-RSA-AES256-GCM-SHA512:DHE-RSA-AES256-GCM-SHA512;
ssl_prefer_server_ciphers off;
ssl_session_cache shared:SSL:10m;
ssl_session_timeout 10m;
```

### Security Headers
```nginx
add_header X-Frame-Options DENY;
add_header X-Content-Type-Options nosniff;
add_header X-XSS-Protection "1; mode=block";
add_header Strict-Transport-Security "max-age=31536000; includeSubDomains";
add_header Content-Security-Policy "default-src 'self'";
```

### Firewall Configuration
```bash
# Allow only necessary ports
ufw allow 22/tcp    # SSH
ufw allow 80/tcp    # HTTP
ufw allow 443/tcp   # HTTPS
ufw enable
```

### Access Control
```bash
# Create service user
useradd -r -s /bin/false rpm-service

# Set file permissions
chown -R rpm-service:rpm-service /opt/rpm-platform
chmod 755 /opt/rpm-platform
```

## Appendix

### A. Docker Compose Files

#### Production Docker Compose
```yaml
version: '3.8'

services:
  frontend:
    image: rpm-platform/frontend:latest
    restart: unless-stopped
    environment:
      - NODE_ENV=production
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/nginx/ssl
    depends_on:
      - backend
    networks:
      - rpm-network

  backend:
    image: rpm-platform/backend:latest
    restart: unless-stopped
    environment:
      - NODE_ENV=production
      - DATABASE_URL=${DATABASE_URL}
      - REDIS_URL=${REDIS_URL}
    depends_on:
      - postgres
      - redis
    networks:
      - rpm-network

  postgres:
    image: postgres:15-alpine
    restart: unless-stopped
    environment:
      - POSTGRES_DB=${POSTGRES_DB}
      - POSTGRES_USER=${POSTGRES_USER}
      - POSTGRES_PASSWORD=${POSTGRES_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./backups:/backups
    networks:
      - rpm-network

  redis:
    image: redis:7-alpine
    restart: unless-stopped
    command: redis-server --requirepass ${REDIS_PASSWORD}
    volumes:
      - redis_data:/data
    networks:
      - rpm-network

  nginx:
    image: nginx:alpine
    restart: unless-stopped
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/nginx/ssl
    depends_on:
      - frontend
      - backend
    networks:
      - rpm-network

volumes:
  postgres_data:
  redis_data:

networks:
  rpm-network:
    driver: bridge
```

### B. Nginx Configuration

#### Production Nginx Config
```nginx
events {
    worker_connections 1024;
}

http {
    include /etc/nginx/mime.types;
    default_type application/octet-stream;

    # SSL configuration
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-RSA-AES256-GCM-SHA512:DHE-RSA-AES256-GCM-SHA512;
    ssl_prefer_server_ciphers off;

    # Security headers
    add_header X-Frame-Options DENY;
    add_header X-Content-Type-Options nosniff;
    add_header X-XSS-Protection "1; mode=block";
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;

    # Gzip compression
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript application/javascript application/xml+rss application/json;

    # Rate limiting
    limit_req_zone $binary_remote_addr zone=api:10m rate=10r/s;

    upstream backend {
        server backend:8000;
    }

    server {
        listen 80;
        server_name rpm-platform.com;
        return 301 https://$server_name$request_uri;
    }

    server {
        listen 443 ssl http2;
        server_name rpm-platform.com;

        ssl_certificate /etc/nginx/ssl/cert.pem;
        ssl_certificate_key /etc/nginx/ssl/key.pem;

        # Frontend
        location / {
            root /usr/share/nginx/html;
            index index.html index.htm;
            try_files $uri $uri/ /index.html;
        }

        # API
        location /api/ {
            limit_req zone=api burst=20 nodelay;
            proxy_pass http://backend;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }

        # Health check
        location /health {
            access_log off;
            return 200 "healthy\n";
            add_header Content-Type text/plain;
        }
    }
}
```

### C. Deployment Scripts

#### Deployment Script
```bash
#!/bin/bash
# deploy.sh - Production deployment script

set -e

echo "🚀 Starting RPM Platform deployment..."

# Check prerequisites
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed"
    exit 1
fi

if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose is not installed"
    exit 1
fi

# Pull latest code
echo "📥 Pulling latest code..."
git pull origin main

# Build frontend
echo "🔨 Building frontend..."
cd frontend
npm ci --production
npm run build
cd ..

# Build backend
echo "🔨 Building backend..."
cd backend
pip install -r requirements.txt
cd ..

# Run tests
echo "🧪 Running tests..."
cd frontend && npm run test && cd ..
cd backend && pytest && cd ..

# Deploy services
echo "🚀 Deploying services..."
docker-compose -f docker-compose.prod.yml up -d

# Wait for services to start
echo "⏳ Waiting for services to start..."
sleep 30

# Verify deployment
echo "✅ Verifying deployment..."
if curl -f https://rpm-platform.com/health; then
    echo "✅ Frontend is healthy"
else
    echo "❌ Frontend health check failed"
    exit 1
fi

if curl -f https://api.rpm-platform.com/health; then
    echo "✅ Backend is healthy"
else
    echo "❌ Backend health check failed"
    exit 1
fi

echo "🎉 Deployment completed successfully!"
```

#### Backup Script
```bash
#!/bin/bash
# backup.sh - Database backup script

set -e

BACKUP_DIR="/opt/rpm-platform/backups"
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="$BACKUP_DIR/backup_$DATE.sql"

echo "📦 Starting database backup..."

# Create backup directory
mkdir -p $BACKUP_DIR

# Create backup
docker-compose exec -T postgres pg_dump -U postgres rpm_production | gzip > $BACKUP_FILE.gz

# Verify backup
if [ -f "$BACKUP_FILE.gz" ]; then
    echo "✅ Backup created: $BACKUP_FILE.gz"
    
    # Clean old backups (keep last 7 days)
    find $BACKUP_DIR -name "backup_*.sql.gz" -mtime +7 -delete
    
    echo "🧹 Old backups cleaned up"
else
    echo "❌ Backup failed"
    exit 1
fi

echo "✅ Backup completed successfully!"
```

### D. Environment Templates

#### Frontend Environment Template
```bash
# frontend/.env.example
VITE_API_URL=http://localhost:8000/api
VITE_ENVIRONMENT=development
VITE_ENABLE_ANALYTICS=false
VITE_MONITORING_ENDPOINT=http://localhost:8001/api
VITE_MONITORING_API_KEY=dev-monitoring-key
```

#### Backend Environment Template
```bash
# backend/.env.example
DATABASE_URL=postgresql://postgres:password@localhost/rpm_platform
REDIS_URL=redis://localhost:6379
SECRET_KEY=your-secret-key-here
JWT_SECRET_KEY=your-jwt-secret-key-here
ENCRYPTION_KEY=your-encryption-key-here
```

---

**Document Version**: 1.0
**Last Updated**: 2024-01-15
**Next Review**: 2024-04-15
**Approved By**: DevOps Team, RPM Platform

This deployment guide should be used as the primary reference for all deployment activities. Regular updates should be made to reflect changes in the deployment process or system architecture.
