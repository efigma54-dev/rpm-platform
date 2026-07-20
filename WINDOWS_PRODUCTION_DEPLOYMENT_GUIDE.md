# RPM Platform Windows Production Deployment Guide

## 🎯 Overview

This guide provides step-by-step instructions for deploying the RPM Platform on Windows with full monitoring, observability, and production-grade infrastructure.

## ✅ Prerequisites

### System Requirements
- **Windows 10/11** or **Windows Server 2019+**
- **Docker Desktop** for Windows (latest version)
- **PowerShell 5.1+** (Windows PowerShell included)
- **Git** for Windows
- **Node.js 18+** (for local development)

### Network Requirements
- **Port 3000**: Frontend application
- **Port 3001**: Grafana dashboard
- **Port 8000**: Backend API
- **Port 5432**: PostgreSQL database
- **Port 6379**: Redis cache
- **Port 9090**: Prometheus metrics
- **Port 9093**: AlertManager
- **Port 80**: Nginx reverse proxy
- **Port 443**: HTTPS (SSL)

## 🚀 Quick Start

### 1. Clone Repository
```powershell
git clone https://github.com/efigma54-dev/rpm-platform.git
cd rpm-platform
```

### 2. Set Execution Policy
```powershell
Set-ExecutionPolicy RemoteSigned -Scope CurrentUser
```

### 3. Run Setup Scripts
```powershell
cd scripts

# Production Monitoring
.\setup-monitoring-working.ps1

# User Training System
.\setup-training-windows.ps1

# Performance Monitoring
.\setup-performance-monitoring-windows.ps1

# Maintenance Procedures
.\setup-maintenance-working.ps1
```

### 4. Start Docker Stack
```powershell
cd monitoring
docker-compose -f docker-compose.monitoring.yml up -d
```

## 📊 Monitoring Setup

### Grafana Configuration

1. **Access Grafana**: http://localhost:3001
   - Username: `admin`
   - Password: `admin123`

2. **Add Prometheus Data Source**:
   - Navigate to **Connections → Data Sources → Add data source**
   - Select **Prometheus**
   - URL: `http://prometheus:9090`
   - Click **Save & Test**

3. **Import Monitoring Dashboards**:
   - Navigate to **Dashboards → Import**
   - Use these dashboard IDs:
     - **Node Exporter Full**: `1860`
     - **Docker Monitoring**: `193`
     - **PostgreSQL**: `9628`
     - **Redis**: `11835`

### Prometheus Targets

Verify all targets are UP:
- **URL**: http://localhost:9090/targets
- **Expected Status**: All targets should show `UP`

### AlertManager Configuration

Access AlertManager: http://localhost:9093
- Default configuration loaded from `./alertmanager/alertmanager.yml`
- Email and Slack notifications configured in setup scripts

## 🐳 Docker Production Stack

### Complete Production Deployment

For full production deployment with all services:

```powershell
# Start complete stack
docker-compose -f docker-compose.production.yml up -d

# Check container status
docker ps

# View logs
docker-compose -f docker-compose.production.yml logs -f
```

### Services Included

| Service | Container | Port | Purpose |
|---------|-----------|------|---------|
| Frontend | rpm-frontend | 3000 | React application |
| Backend | rpm-backend | 8000 | Node.js API |
| PostgreSQL | rpm-postgres | 5432 | Primary database |
| Redis | rpm-redis | 6379 | Cache & sessions |
| Nginx | rpm-nginx | 80/443 | Reverse proxy |
| Prometheus | rpm-prometheus | 9090 | Metrics collection |
| Grafana | rpm-grafana | 3001 | Visualization |
| AlertManager | rpm-alertmanager | 9093 | Alerting |
| Node Exporter | rpm-node-exporter | 9100 | System metrics |
| PostgreSQL Exporter | rpm-postgres-exporter | 9187 | DB metrics |
| Redis Exporter | rpm-redis-exporter | 9121 | Cache metrics |
| cAdvisor | rpm-cadvisor | 8081 | Container metrics |

## 🔧 Environment Configuration

### Environment Variables

Create `.env.production` file (never commit to Git):

```env
# Database
POSTGRES_DB=rpm_platform
POSTGRES_USER=postgres
POSTGRES_PASSWORD=your_secure_password
DATABASE_URL=postgresql://postgres:your_secure_password@postgres:5432/rpm_platform

# Supabase
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_KEY=your_service_key

# Grafana
GRAFANA_ADMIN_PASSWORD=your_grafana_password

# Redis
REDIS_URL=redis://redis:6379
```

## 🛡️ Security Configuration

### Windows Firewall Rules

Run as Administrator:

```powershell
# Allow RPM Platform services
New-NetFirewallRule -DisplayName "RPM Platform Frontend" -Direction Inbound -Protocol TCP -LocalPort 3000 -Action Allow
New-NetFirewallRule -DisplayName "RPM Platform Backend" -Direction Inbound -Protocol TCP -LocalPort 8000 -Action Allow
New-NetFirewallRule -DisplayName "RPM Platform Grafana" -Direction Inbound -Protocol TCP -LocalPort 3001 -Action Allow
New-NetFirewallRule -DisplayName "RPM Platform Prometheus" -Direction Inbound -Protocol TCP -LocalPort 9090 -Action Allow
New-NetFirewallRule -DisplayName "RPM Platform Metrics" -Direction Inbound -Protocol TCP -LocalPort 8080 -Action Allow
```

### SSL/TLS Configuration

For production HTTPS:
1. Obtain SSL certificates (Let's Encrypt recommended)
2. Place certificates in `nginx/ssl/` directory
3. Update `nginx/nginx.conf` for HTTPS
4. Restart Nginx container

## 📋 Maintenance Procedures

### Automated Maintenance

Daily maintenance runs automatically at 2:00 AM:
- System health checks
- Database backups
- Log cleanup
- Performance monitoring

### Manual Maintenance

```powershell
# Run daily maintenance manually
cd maintenance\scripts
.\daily-maintenance.ps1

# Check system health
Get-Service rpm-platform*

# View logs
Get-Content logs\*.log | Select-Object -Last 50
```

### Backup Procedures

- **Daily**: Database backups (7-day retention)
- **Weekly**: Full application backups (4-week retention)
- **Monthly**: Archive backups (12-month retention)

Backup location: `backups/` directory

## 🔍 Troubleshooting

### Common Issues

#### Port Conflicts
```powershell
# Check what's using ports
netstat -ano | findstr :3000
netstat -ano | findstr :8000

# Stop conflicting services
Stop-Service -Name "conflicting-service"
```

#### Docker Issues
```powershell
# Check Docker status
docker version
docker info

# Restart Docker
Restart-Service docker

# Clean up containers
docker system prune -a
```

#### Container Not Starting
```powershell
# Check container logs
docker logs rpm-frontend
docker logs rpm-backend
docker logs rpm-postgres

# Restart specific container
docker restart rpm-frontend
```

#### Monitoring Issues
```powershell
# Check Prometheus targets
curl http://localhost:9090/targets

# Check Grafana data source
curl http://localhost:3001/api/datasources

# Restart monitoring stack
cd monitoring
docker-compose restart
```

## 📈 Performance Optimization

### Database Optimization
- PostgreSQL configuration tuned for production
- Connection pooling configured
- Index optimization implemented
- Query performance monitoring

### Application Optimization
- React production build optimized
- Node.js clustering enabled
- Redis caching implemented
- CDN integration ready

### Monitoring Optimization
- Prometheus retention: 30 days
- Grafana dashboard caching enabled
- Alert thresholds configured
- Performance baselines established

## 🚀 Scaling Considerations

### Horizontal Scaling
- Load balancer configuration in Nginx
- Database read replicas supported
- Redis clustering ready
- Container orchestration (Kubernetes) ready

### Vertical Scaling
- Resource limits configured in Docker
- Memory and CPU monitoring enabled
- Auto-scaling alerts configured
- Performance benchmarks established

## 📞 Support and Documentation

### Documentation Locations
- **Setup Scripts**: `scripts/` directory
- **Monitoring Configs**: `monitoring/` directory
- **Training Materials**: `training/` directory
- **Maintenance Guides**: `maintenance/` directory

### Support Contacts
- **System Administrator**: admin@rpm-platform.com
- **Database Administrator**: dba@rpm-platform.com
- **Security Team**: security@rpm-platform.com
- **Development Team**: dev@rpm-platform.com

### Emergency Contacts
- **Critical Issues**: pagerduty@rpm-platform.com
- **Security Incidents**: security-alerts@rpm-platform.com
- **Service Outages**: outage@rpm-platform.com

## 🎯 Production Readiness Checklist

### ✅ Pre-Deployment
- [ ] Environment variables configured
- [ ] SSL certificates installed
- [ ] Firewall rules configured
- [ ] Backup procedures tested
- [ ] Monitoring dashboards configured
- [ ] Alert thresholds set
- [ ] Security audit completed
- [ ] Performance testing completed

### ✅ Post-Deployment
- [ ] All services running
- [ ] Monitoring data flowing
- [ ] Alerts working
- [ ] Backups executing
- [ ] Performance baseline established
- [ ] User access verified
- [ ] Documentation updated

### ✅ Ongoing Operations
- [ ] Daily maintenance running
- [ ] Weekly health checks
- [ ] Monthly security updates
- [ ] Quarterly performance reviews
- [ ] Annual disaster recovery tests

## 🎉 Success Metrics

### System Metrics
- **Uptime**: >99.9%
- **Response Time**: <200ms (95th percentile)
- **Error Rate**: <1%
- **Database Performance**: <100ms query time

### User Metrics
- **Login Success Rate**: >99%
- **Page Load Time**: <3 seconds
- **Feature Adoption**: >80%
- **User Satisfaction**: >4.5/5

### Operational Metrics
- **Backup Success Rate**: 100%
- **Alert Response Time**: <15 minutes
- **Security Incident Response**: <1 hour
- **Maintenance Window**: <30 minutes

---

**🎯 Your RPM Platform is now production-ready on Windows!**

This deployment provides enterprise-grade monitoring, security, and scalability for medical workflow management.
