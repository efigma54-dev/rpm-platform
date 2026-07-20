# Production Deployment Guide - RPM Platform with Supabase

This guide covers the complete production deployment process for the RPM Platform using Supabase as the database backend.

## 🚀 Quick Start

### Prerequisites
- Docker and Docker Compose installed
- Supabase project created and configured
- SSL certificates (for HTTPS)
- Domain name configured
- Environment variables set

### 1. Environment Configuration

Create `.env.production` file:

```bash
# Supabase Configuration
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Application Configuration
API_BASE_URL=https://api.your-domain.com
SECRET_KEY=your-super-secret-jwt-key-minimum-32-characters
REDIS_PASSWORD=your-redis-password

# CORS Configuration
CORS_ORIGINS=https://your-domain.com,https://www.your-domain.com

# SSL Configuration
SSL_CERT_PATH=/etc/nginx/ssl/cert.pem
SSL_KEY_PATH=/etc/nginx/ssl/key.pem
```

### 2. SSL Certificate Setup

```bash
# Create SSL directory
mkdir -p nginx/ssl

# Copy your SSL certificates
cp your-cert.pem nginx/ssl/cert.pem
cp your-key.pem nginx/ssl/key.pem

# Set proper permissions
chmod 600 nginx/ssl/key.pem
chmod 644 nginx/ssl/cert.pem
```

### 3. Database Setup

Execute the Supabase schema and RLS policies:

```bash
# 1. Run the main schema
psql $DATABASE_URL -f supabase_schema.sql

# 2. Apply RLS policies
psql $DATABASE_URL -f RLS_POLICIES.md

# 3. Create indexes for performance
psql $DATABASE_URL -f performance_indexes.sql
```

### 4. Deploy with Docker Compose

```bash
# Build and start services
docker-compose -f docker-compose.prod.yml up -d

# Check service status
docker-compose -f docker-compose.prod.yml ps

# View logs
docker-compose -f docker-compose.prod.yml logs -f
```

## 📋 Production Configuration

### Nginx Configuration

Create `nginx/nginx.conf`:

```nginx
events {
    worker_connections 1024;
}

http {
    upstream backend {
        server backend:8000;
    }

    # Rate limiting
    limit_req_zone $binary_remote_addr zone=api:10m rate=10r/s;
    limit_req_zone $binary_remote_addr zone=login:10m rate=1r/s;

    server {
        listen 80;
        server_name your-domain.com www.your-domain.com;
        
        # Redirect to HTTPS
        return 301 https://$server_name$request_uri;
    }

    server {
        listen 443 ssl http2;
        server_name your-domain.com www.your-domain.com;

        # SSL Configuration
        ssl_certificate /etc/nginx/ssl/cert.pem;
        ssl_certificate_key /etc/nginx/ssl/key.pem;
        ssl_protocols TLSv1.2 TLSv1.3;
        ssl_ciphers ECDHE-RSA-AES256-GCM-SHA512:DHE-RSA-AES256-GCM-SHA512;
        ssl_prefer_server_ciphers off;

        # Security Headers
        add_header X-Frame-Options DENY;
        add_header X-Content-Type-Options nosniff;
        add_header X-XSS-Protection "1; mode=block";
        add_header Strict-Transport-Security "max-age=63072000; includeSubDomains; preload";

        # Frontend
        location / {
            root /usr/share/nginx/html;
            try_files $uri $uri/ /index.html;
            
            # Cache static assets
            location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
                expires 1y;
                add_header Cache-Control "public, immutable";
            }
        }

        # API Backend
        location /api/ {
            limit_req zone=api burst=20 nodelay;
            proxy_pass http://backend;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
            
            # Timeout settings
            proxy_connect_timeout 30s;
            proxy_send_timeout 30s;
            proxy_read_timeout 30s;
        }

        # Login endpoint (stricter rate limiting)
        location /api/auth/login {
            limit_req zone=login burst=5 nodelay;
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

### Redis Configuration

Create `redis/redis.conf`:

```conf
# Security
requirepass your-redis-password
protected-mode yes

# Performance
maxmemory 256mb
maxmemory-policy allkeys-lru

# Persistence
save 900 1
save 300 10
save 60 10000

# Logging
loglevel notice
logfile /var/log/redis/redis-server.log

# Network
timeout 300
tcp-keepalive 300
```

## 🔒 Security Configuration

### 1. Supabase Security

```sql
-- Enable RLS on all tables
ALTER TABLE patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE doctors ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE vitals ENABLE ROW LEVEL SECURITY;
ALTER TABLE alerts ENABLE ROW LEVEL SECURITY;

-- Create secure views for analytics
CREATE OR REPLACE VIEW public.patient_summary AS
SELECT 
    p.id,
    p.full_name,
    p.status,
    p.room_number,
    COUNT(a.id) as appointment_count,
    COUNT(v.id) as vitals_count,
    COUNT(al.id) as alert_count
FROM patients p
LEFT JOIN appointments a ON p.id = a.patient_id
LEFT JOIN vitals v ON p.id = v.patient_id
LEFT JOIN alerts al ON p.id = al.patient_id
GROUP BY p.id, p.full_name, p.status, p.room_number;

-- Grant access to secure view
GRANT SELECT ON public.patient_summary TO authenticated;
```

### 2. Environment Security

```bash
# Secure environment file
chmod 600 .env.production

# Use Docker secrets for sensitive data
echo "your-secret-key" | docker secret create jwt_secret -

# Update docker-compose to use secrets
secrets:
  jwt_secret:
    external: true
```

### 3. Network Security

```yaml
# In docker-compose.prod.yml
networks:
  rpm-network:
    driver: bridge
    internal: false  # Set to true for complete isolation
    ipam:
      config:
        - subnet: 172.20.0.0/16
```

## 📊 Monitoring and Logging

### 1. Application Monitoring

```bash
# Enable monitoring in frontend environment
VITE_ENABLE_SUPABASE_METRICS=true
VITE_ENABLE_SUPABASE_LOGGING=true
VITE_SUPABASE_LOG_LEVEL=warn

# Backend monitoring
LOG_LEVEL=WARNING
ENABLE_PERFORMANCE_MONITORING=true
```

### 2. Health Checks

```bash
# Frontend health check
curl https://your-domain.com/health

# Backend health check
curl https://your-domain.com/api/health

# Supabase health check
curl https://your-project.supabase.co/rest/v1/
```

### 3. Log Management

```bash
# View application logs
docker-compose -f docker-compose.prod.yml logs -f backend

# View Nginx logs
docker-compose -f docker-compose.prod.yml logs -f nginx

# Log rotation setup
sudo nano /etc/logrotate.d/rpm-platform
```

## 🔄 CI/CD Pipeline

### GitHub Actions Workflow

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '18'
        cache: 'npm'
        cache-dependency-path: frontend/package-lock.json
    
    - name: Build Frontend
      run: |
        cd frontend
        npm ci
        npm run build
    
    - name: Build Backend
      run: |
        cd backend
        pip install -r requirements.txt
    
    - name: Deploy to Server
      uses: appleboy/ssh-action@v0.1.5
      with:
        host: ${{ secrets.HOST }}
        username: ${{ secrets.USERNAME }}
        key: ${{ secrets.SSH_KEY }}
        script: |
          cd /path/to/rpm-platform
          git pull origin main
          docker-compose -f docker-compose.prod.yml down
          docker-compose -f docker-compose.prod.yml up -d --build
```

## 🚦 Performance Optimization

### 1. Database Optimization

```sql
-- Create performance indexes
CREATE INDEX CONCURRENTLY idx_patients_status ON patients(status);
CREATE INDEX CONCURRENTLY idx_appointments_date ON appointments(appointment_date);
CREATE INDEX CONCURRENTLY idx_vitals_patient_timestamp ON vitals(patient_id, timestamp DESC);
CREATE INDEX CONCURRENTLY idx_alerts_patient_status ON alerts(patient_id, status);

-- Partition large tables (if needed)
CREATE TABLE vitals_2024 PARTITION OF vitals
FOR VALUES FROM ('2024-01-01') TO ('2025-01-01');
```

### 2. Caching Strategy

```python
# Backend caching with Redis
from fastapi_cache import FastAPICache
from fastapi_cache.backends.redis import RedisBackend

FastAPICache.init(RedisBackend(redis_client), prefix="rpm-cache")

@cache(expire=60)  # Cache for 1 minute
async def get_dashboard_stats():
    # Expensive aggregation query
    pass
```

### 3. Frontend Optimization

```typescript
// Implement service worker for caching
// public/sw.js
self.addEventListener('fetch', event => {
  if (event.request.url.includes('/api/')) {
    event.respondWith(
      caches.open('api-cache').then(cache => {
        return cache.match(event.request).then(response => {
          return response || fetch(event.request).then(response => {
            cache.put(event.request, response.clone());
            return response;
          });
        });
      })
    );
  }
});
```

## 🔧 Maintenance Tasks

### Daily Tasks

```bash
#!/bin/bash
# daily_maintenance.sh

# Check service health
docker-compose -f docker-compose.prod.yml ps

# Check disk space
df -h

# Check memory usage
free -h

# Rotate logs
logrotate /etc/logrotate.d/rpm-platform

# Backup database
pg_dump $DATABASE_URL > backup_$(date +%Y%m%d).sql
```

### Weekly Tasks

```bash
#!/bin/bash
# weekly_maintenance.sh

# Update containers
docker-compose -f docker-compose.prod.yml pull
docker-compose -f docker-compose.prod.yml up -d

# Clean up old images
docker image prune -f

# Performance monitoring
docker stats --no-stream
```

### Monthly Tasks

```bash
#!/bin/bash
# monthly_maintenance.sh

# Security updates
apt update && apt upgrade -y

# SSL certificate renewal
certbot renew

# Database maintenance
VACUUM ANALYZE;
REINDEX DATABASE rpm_platform;
```

## 🚨 Troubleshooting

### Common Issues

1. **Database Connection Failed**
   ```bash
   # Check Supabase status
   curl https://your-project.supabase.co/rest/v1/
   
   # Check environment variables
   docker-compose -f docker-compose.prod.yml exec backend env | grep SUPABASE
   ```

2. **High Memory Usage**
   ```bash
   # Check container resource usage
   docker stats
   
   # Restart services
   docker-compose -f docker-compose.prod.yml restart
   ```

3. **SSL Certificate Issues**
   ```bash
   # Check certificate validity
   openssl x509 -in nginx/ssl/cert.pem -text -noout
   
   # Test SSL configuration
   openssl s_client -connect your-domain.com:443
   ```

### Emergency Procedures

1. **Service Down**
   ```bash
   # Quick restart
   docker-compose -f docker-compose.prod.yml restart
   
   # Check logs for errors
   docker-compose -f docker-compose.prod.yml logs --tail=100
   ```

2. **Database Issues**
   ```bash
   # Switch to read-only mode
   # Update Supabase settings to read-only
   
   # Restore from backup
   psql $DATABASE_URL < backup_20240101.sql
   ```

## 📞 Support

For production issues:
1. Check the monitoring dashboard
2. Review application logs
3. Check Supabase status page
4. Contact infrastructure team

---

**🎉 Your RPM Platform is now production-ready with Supabase!**
