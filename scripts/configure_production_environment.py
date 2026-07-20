#!/usr/bin/env python3
"""
Production Environment Configuration Script
Sets up production environment variables and reCAPTCHA keys
"""

import os
import sys
import json
import logging
import secrets
from datetime import datetime
from pathlib import Path
from typing import Dict, Any

# Setup logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler('production_config_setup.log'),
        logging.StreamHandler(sys.stdout)
    ]
)
logger = logging.getLogger(__name__)

class ProductionEnvironmentSetup:
    def __init__(self):
        self.project_root = Path(__file__).parent.parent
        self.backend_dir = self.project_root / "backend"
        self.frontend_dir = self.project_root / "frontend"
        
    def generate_secure_keys(self) -> Dict[str, str]:
        """Generate secure keys for production"""
        logger.info("Generating secure keys...")
        
        keys = {
            "JWT_SECRET_KEY": secrets.token_urlsafe(64),
            "SESSION_SECRET": secrets.token_urlsafe(32),
            "ENCRYPTION_KEY": secrets.token_urlsafe(32),
            "API_SECRET_KEY": secrets.token_urlsafe(32),
            "WEBHOOK_SECRET": secrets.token_urlsafe(32),
            "CORS_SECRET": secrets.token_urlsafe(16),
            "RATE_LIMIT_SECRET": secrets.token_urlsafe(16),
            "DATABASE_ENCRYPTION_KEY": secrets.token_urlsafe(32),
            "REDIS_PASSWORD": secrets.token_urlsafe(16),
            "MONITORING_SECRET": secrets.token_urlsafe(16)
        }
        
        return keys
    
    def create_production_env_files(self):
        """Create production environment files"""
        logger.info("Creating production environment files...")
        
        # Generate secure keys
        secure_keys = self.generate_secure_keys()
        
        # Backend production environment
        backend_env = f"""# Production Environment Variables
# Generated on: {datetime.utcnow().isoformat()}
# IMPORTANT: Replace placeholder values with actual production credentials

# Database Configuration
DATABASE_URL=postgresql://username:password@localhost:5432/rpm_platform_prod
DATABASE_POOL_SIZE=20
DATABASE_MAX_OVERFLOW=30
DATABASE_POOL_TIMEOUT=30

# Supabase Configuration
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-supabase-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key

# Firebase Configuration
FIREBASE_PROJECT_ID=your-firebase-project-id
FIREBASE_PRIVATE_KEY_ID=your-private-key-id
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\\nYOUR_PRIVATE_KEY_HERE\\n-----END PRIVATE KEY-----\\n"
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com
FIREBASE_CLIENT_ID=your-client-id

# reCAPTCHA Configuration (Production)
FIREBASE_RECAPTCHA_SITE_KEY=6Lc-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
FIREBASE_RECAPTCHA_SECRET_KEY=6Lc-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx

# Security Keys (Auto-generated)
JWT_SECRET_KEY={secure_keys['JWT_SECRET_KEY']}
JWT_ALGORITHM=HS256
JWT_EXPIRE_MINUTES=1440
SESSION_SECRET={secure_keys['SESSION_SECRET']}
ENCRYPTION_KEY={secure_keys['ENCRYPTION_KEY']}

# API Security
API_SECRET_KEY={secure_keys['API_SECRET_KEY']}
API_VERSION=v1
API_RATE_LIMIT=1000/hour
CORS_ORIGINS=https://yourdomain.com,https://www.yourdomain.com

# SMS Configuration
TWILIO_ACCOUNT_SID=your-twilio-account-sid
TWILIO_AUTH_TOKEN=your-twilio-auth-token
TWILIO_PHONE_NUMBER=+1234567890
TWILIO_WEBHOOK_URL=https://yourdomain.com/api/sms/webhook

# MessageBird (Alternative SMS Provider)
MESSAGEBIRD_API_KEY=your-messagebird-api-key
MESSAGEBIRD_PHONE_NUMBER=+1234567890

# Redis Configuration
REDIS_URL=redis://localhost:6379/0
REDIS_PASSWORD={secure_keys['REDIS_PASSWORD']}
REDIS_DB=0

# Email Configuration
SMTP_HOST=smtp.yourprovider.com
SMTP_PORT=587
SMTP_USERNAME=your-email@yourdomain.com
SMTP_PASSWORD=your-email-password
SMTP_USE_TLS=true

# Monitoring Configuration
SENTRY_DSN=https://your-sentry-dsn@sentry.io/project-id
LOG_LEVEL=INFO
MONITORING_SECRET={secure_keys['MONITORING_SECRET']}
ENABLE_METRICS=true

# Storage Configuration
AWS_ACCESS_KEY_ID=your-aws-access-key
AWS_SECRET_ACCESS_KEY=your-aws-secret-key
AWS_REGION=us-east-1
AWS_S3_BUCKET=rpm-platform-prod

# Webhook Configuration
WEBHOOK_SECRET={secure_keys['WEBHOOK_SECRET']}
WEBHOOK_URL=https://yourdomain.com/api/webhooks

# Rate Limiting
RATE_LIMIT_SECRET={secure_keys['RATE_LIMIT_SECRET']}
RATE_LIMIT_REQUESTS=100
RATE_LIMIT_WINDOW=3600

# CORS Configuration
CORS_SECRET={secure_keys['CORS_SECRET']}
CORS_ALLOW_CREDENTIALS=true
CORS_ALLOW_METHODS=GET,POST,PUT,DELETE,OPTIONS
CORS_ALLOW_HEADERS=*

# Content Security Policy
CSP_NONCE_SECRET={secure_keys['API_SECRET_KEY']}

# Database Encryption
DATABASE_ENCRYPTION_KEY={secure_keys['DATABASE_ENCRYPTION_KEY']}

# International Support
INTERNATIONAL_SUPPORT_ENABLED=true
DEFAULT_COUNTRY=US
SUPPORTED_LANGUAGES=en,es,fr,de,it,pt,nl,sv,da,fi,pl,cs,hu,el,ja,ko,zh,ar,hi

# Production Settings
DEBUG=false
ENVIRONMENT=production
LOG_FILE_PATH=/var/log/rpm_platform/rpm_platform.log
MAX_UPLOAD_SIZE=10485760
SESSION_TIMEOUT=3600

# Health Check Configuration
HEALTH_CHECK_INTERVAL=60
HEALTH_CHECK_TIMEOUT=30
HEALTH_CHECK_RETRIES=3

# Performance Configuration
ENABLE_CACHING=true
CACHE_TTL=3600
ENABLE_COMPRESSION=true
COMPRESSION_LEVEL=6

# Security Headers
SECURE_SSL_REDIRECT=true
SECURE_HSTS_SECONDS=31536000
SECURE_CONTENT_TYPE_NOSNIFF=true
SECURE_BROWSER_XSS_FILTER=true
SECURE_FRAME_DENY=true
"""
        
        # Frontend production environment
        frontend_env = f"""# Frontend Production Environment Variables
# Generated on: {datetime.utcnow().isoformat()}
# IMPORTANT: Replace placeholder values with actual production credentials

# API Configuration
VITE_API_BASE_URL=https://api.yourdomain.com
VITE_API_VERSION=v1
VITE_API_TIMEOUT=30000

# Firebase Configuration
VITE_FIREBASE_PROJECT_ID=your-firebase-project-id
VITE_FIREBASE_APP_ID=your-firebase-app-id
VITE_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
VITE_FIREBASE_MEASUREMENT_ID=your-measurement-id

# reCAPTCHA Configuration
VITE_RECAPTCHA_SITE_KEY=6Lc-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx

# Application Configuration
VITE_APP_NAME=MediPulse
VITE_APP_VERSION=1.0.0
VITE_APP_DESCRIPTION=RPM Platform - Remote Patient Monitoring
VITE_APP_URL=https://yourdomain.com

# Analytics Configuration
VITE_GA_TRACKING_ID=GA-XXXXXXXXX
VITE_HOTJAR_ID=your-hotjar-id
VITE_SENTRY_DSN=https://your-sentry-dsn@sentry.io/project-id

# Feature Flags
VITE_ENABLE_ANALYTICS=true
VITE_ENABLE_MONITORING=true
VITE_ENABLE_ERROR_REPORTING=true
VITE_ENABLE_PERFORMANCE_MONITORING=true

# International Configuration
VITE_DEFAULT_LANGUAGE=en
VITE_SUPPORTED_COUNTRIES=US,CA,GB,AU,IN,DE,FR,IT,ES,NL
VITE_ENABLE_INTERNATIONAL_PHONE=true

# Map Configuration
VITE_MAP_API_KEY=your-map-api-key
VITE_MAP_DEFAULT_LAT=40.7128
VITE_MAP_DEFAULT_LNG=-74.0060

# Payment Configuration
VITE_STRIPE_PUBLISHABLE_KEY=pk_live_your_stripe_publishable_key
VITE_CURRENCY=USD

# Social Configuration
VITE_FACEBOOK_APP_ID=your-facebook-app-id
VITE_TWITTER_HANDLE=your-twitter-handle
VITE_LINKEDIN_COMPANY_ID=your-linkedin-company-id

# Support Configuration
VITE_SUPPORT_EMAIL=support@yourdomain.com
VITE_SUPPORT_PHONE=+1-800-123-4567
VITE_HELP_URL=https://help.yourdomain.com

# Legal Configuration
VITE_PRIVACY_URL=https://yourdomain.com/privacy
VITE_TERMS_URL=https://yourdomain.com/terms
VITE_COOKIES_URL=https://yourdomain.com/cookies

# Development Configuration
VITE_DEV_MODE=false
VITE_DEBUG=false
VITE_LOG_LEVEL=warn
"""
        
        # Save backend environment file
        backend_env_path = self.backend_dir / ".env.production"
        with open(backend_env_path, 'w', encoding='utf-8') as f:
            f.write(backend_env)
        
        # Save frontend environment file
        frontend_env_path = self.frontend_dir / ".env.production"
        with open(frontend_env_path, 'w', encoding='utf-8') as f:
            f.write(frontend_env)
        
        logger.info(f"Backend production environment created: {backend_env_path}")
        logger.info(f"Frontend production environment created: {frontend_env_path}")
        
        return backend_env_path, frontend_env_path
    
    def create_recaptcha_setup_guide(self):
        """Create reCAPTCHA setup guide"""
        logger.info("Creating reCAPTCHA setup guide...")
        
        guide = """# reCAPTCHA Production Setup Guide

## Overview
This guide will help you set up reCAPTCHA for production use in your RPM Platform.

## Step 1: Create reCAPTCHA Keys

1. Go to [Google reCAPTCHA Admin Console](https://www.google.com/recaptcha/admin/create)
2. Sign in with your Google account
3. Fill in the form:
   - **Label**: RPM Platform Production
   - **reCAPTCHA type**: reCAPTCHA v2
   - **Domains**: 
     - yourdomain.com
     - www.yourdomain.com
     - api.yourdomain.com
     - app.yourdomain.com
   - **Owners**: Add your email address
4. Accept the terms of service
5. Click **Submit**

## Step 2: Get Your Keys

After submission, you'll receive:
- **Site Key**: Used in your frontend application
- **Secret Key**: Used in your backend application

## Step 3: Update Environment Variables

### Backend (.env.production)
```bash
FIREBASE_RECAPTCHA_SITE_KEY=6Lc-YOUR_SITE_KEY_HERE
FIREBASE_RECAPTCHA_SECRET_KEY=6Lc-YOUR_SECRET_KEY_HERE
```

### Frontend (.env.production)
```bash
VITE_RECAPTCHA_SITE_KEY=6Lc-YOUR_SITE_KEY_HERE
```

## Step 4: Update Firebase Configuration

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project
3. Go to **Authentication** → **Settings** → **Sign-in method**
4. Enable **Phone** authentication
5. Configure **reCAPTCHA** settings:
   - Enter your reCAPTCHA site key
   - Set up phone number verification settings

## Step 5: Test Configuration

### Backend Test
```bash
# Test reCAPTCHA verification
curl -X POST https://api.yourdomain.com/api/auth/test-recaptcha \\
  -H "Content-Type: application/json" \\
  -d '{"token": "test_token"}'
```

### Frontend Test
```javascript
// Test reCAPTCHA in browser
grecaptcha.ready(function() {
  grecaptcha.execute('6Lc-YOUR_SITE_KEY_HERE', {action: 'submit'}).then(function(token) {
    console.log('reCAPTCHA token:', token);
  });
});
```

## Step 6: Security Considerations

1. **Never expose secret keys** in frontend code
2. **Use different keys** for development and production
3. **Monitor reCAPTCHA scores** and adjust thresholds
4. **Set up rate limiting** for reCAPTCHA verification
5. **Log verification attempts** for security monitoring

## Step 7: Monitoring and Analytics

1. Monitor reCAPTCHA success rates
2. Track verification failures
3. Set up alerts for unusual patterns
4. Analyze user experience impact

## Troubleshooting

### Common Issues
- **Invalid site key**: Check domain configuration
- **Network errors**: Verify CORS settings
- **Score too low**: Adjust risk assessment settings
- **Timeout issues**: Check network connectivity

### Debug Mode
For testing, you can temporarily enable debug mode:
```bash
# Backend
RECAPTCHA_DEBUG=true

# Frontend
VITE_RECAPTCHA_DEBUG=true
```

## Production Checklist

- [ ] reCAPTCHA keys generated and configured
- [ ] Domain whitelist updated
- [ ] Firebase authentication configured
- [ ] Backend endpoints updated
- [ ] Frontend integration tested
- [ ] Error handling implemented
- [ ] Monitoring set up
- [ ] Security review completed
- [ ] Documentation updated

## Support

If you encounter issues:
1. Check Google reCAPTCHA documentation
2. Verify Firebase authentication settings
3. Review your domain configuration
4. Check network and CORS settings
5. Contact Google reCAPTCHA support if needed

## Security Best Practices

1. **Rotate keys regularly** (every 90 days)
2. **Monitor usage patterns**
3. **Implement backup verification methods**
4. **Keep documentation updated**
5. **Train support team on reCAPTCHA issues**

---

**Important**: This guide should be followed carefully to ensure proper security and functionality of your production application.
"""
        
        # Save guide
        guide_path = self.project_root / "RECAPTCHA_PRODUCTION_SETUP_GUIDE.md"
        with open(guide_path, 'w', encoding='utf-8') as f:
            f.write(guide)
        
        logger.info(f"reCAPTCHA setup guide created: {guide_path}")
        return guide_path
    
    def create_production_deployment_script(self):
        """Create production deployment script"""
        logger.info("Creating production deployment script...")
        
        deployment_script = """#!/bin/bash

# RPM Platform Production Deployment Script
# This script automates the deployment process for production

set -e  # Exit on any error

# Configuration
PROJECT_NAME="rpm-platform"
BACKUP_DIR="/var/backups/$PROJECT_NAME"
LOG_FILE="/var/log/$PROJECT_NAME/deployment.log"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)

# Colors for output
RED='\\033[0;31m'
GREEN='\\033[0;32m'
YELLOW='\\033[1;33m'
NC='\\033[0m' # No Color

# Logging function
log() {
    echo "$(date '+%Y-%m-%d %H:%M:%S') - $1" | tee -a "$LOG_FILE"
}

# Error handling
error_exit() {
    echo -e "${RED}ERROR: $1${NC}" | tee -a "$LOG_FILE"
    exit 1
}

# Success message
success() {
    echo -e "${GREEN}SUCCESS: $1${NC}" | tee -a "$LOG_FILE"
}

# Warning message
warning() {
    echo -e "${YELLOW}WARNING: $1${NC}" | tee -a "$LOG_FILE"
}

# Check if running as root
check_root() {
    if [[ $EUID -eq 0 ]]; then
        error_exit "This script should not be run as root for security reasons"
    fi
}

# Check prerequisites
check_prerequisites() {
    log "Checking prerequisites..."
    
    # Check if required commands exist
    command -v docker >/dev/null 2>&1 || error_exit "Docker is not installed"
    command -v docker-compose >/dev/null 2>&1 || error_exit "Docker Compose is not installed"
    command -v git >/dev/null 2>&1 || error_exit "Git is not installed"
    
    # Check if environment files exist
    if [[ ! -f "backend/.env.production" ]]; then
        error_exit "Backend production environment file not found"
    fi
    
    if [[ ! -f "frontend/.env.production" ]]; then
        error_exit "Frontend production environment file not found"
    fi
    
    success "Prerequisites check completed"
}

# Create backup
create_backup() {
    log "Creating backup..."
    
    mkdir -p "$BACKUP_DIR"
    
    # Backup current deployment
    if [[ -d "/opt/$PROJECT_NAME" ]]; then
        tar -czf "$BACKUP_DIR/$PROJECT_NAME_$TIMESTAMP.tar.gz" -C /opt "$PROJECT_NAME"
        success "Backup created: $BACKUP_DIR/$PROJECT_NAME_$TIMESTAMP.tar.gz"
    fi
}

# Update code
update_code() {
    log "Updating code..."
    
    # Pull latest changes
    git pull origin main || error_exit "Failed to pull latest changes"
    
    success "Code updated successfully"
}

# Build frontend
build_frontend() {
    log "Building frontend..."
    
    cd frontend
    
    # Install dependencies
    npm ci --production || error_exit "Failed to install frontend dependencies"
    
    # Build for production
    npm run build || error_exit "Failed to build frontend"
    
    cd ..
    success "Frontend built successfully"
}

# Build backend
build_backend() {
    log "Building backend..."
    
    cd backend
    
    # Build Docker image
    docker build -t "$PROJECT_NAME-backend:$TIMESTAMP" . || error_exit "Failed to build backend Docker image"
    
    cd ..
    success "Backend built successfully"
}

# Run database migrations
run_migrations() {
    log "Running database migrations..."
    
    cd backend
    
    # Run migrations using Docker
    docker run --rm \\
        --env-file .env.production \\
        "$PROJECT_NAME-backend:$TIMESTAMP" \\
        python -m alembic upgrade head || error_exit "Failed to run migrations"
    
    cd ..
    success "Database migrations completed"
}

# Deploy services
deploy_services() {
    log "Deploying services..."
    
    # Stop existing services
    docker-compose down || warning "Failed to stop existing services"
    
    # Start new services
    docker-compose -f docker-compose.prod.yml up -d || error_exit "Failed to start services"
    
    success "Services deployed successfully"
}

# Health check
health_check() {
    log "Performing health check..."
    
    # Wait for services to start
    sleep 30
    
    # Check backend health
    for i in {1..10}; do
        if curl -f http://localhost:8000/api/health >/dev/null 2>&1; then
            success "Backend health check passed"
            break
        elif [[ $i -eq 10 ]]; then
            error_exit "Backend health check failed after 10 attempts"
        else
            warning "Backend health check attempt $i failed, retrying..."
            sleep 10
        fi
    done
    
    # Check frontend health
    if curl -f http://localhost:3000 >/dev/null 2>&1; then
        success "Frontend health check passed"
    else
        error_exit "Frontend health check failed"
    fi
}

# Cleanup old images
cleanup() {
    log "Cleaning up old Docker images..."
    
    # Remove old Docker images (keep last 5)
    docker images "$PROJECT_NAME-backend" --format "table {{.Repository}}:{{.Tag}}" | tail -n +2 | tail -n +6 | xargs -r docker rmi || warning "Failed to cleanup old images"
    
    success "Cleanup completed"
}

# Send notification
send_notification() {
    log "Sending deployment notification..."
    
    # Send notification (implement your notification system)
    # curl -X POST "https://your-notification-service.com/deploy" \\
    #     -H "Content-Type: application/json" \\
    #     -d '{"service": "rpm-platform", "status": "success", "timestamp": "'$(date -Iseconds)'"}'
    
    success "Deployment notification sent"
}

# Main deployment function
main() {
    log "Starting production deployment..."
    
    check_root
    check_prerequisites
    create_backup
    update_code
    build_frontend
    build_backend
    run_migrations
    deploy_services
    health_check
    cleanup
    send_notification
    
    success "Production deployment completed successfully!"
    log "Deployment completed at: $(date)"
}

# Handle script arguments
case "${1:-}" in
    "backup")
        create_backup
        ;;
    "build")
        build_frontend
        build_backend
        ;;
    "deploy")
        main
        ;;
    "health")
        health_check
        ;;
    "cleanup")
        cleanup
        ;;
    *)
        echo "Usage: $0 {backup|build|deploy|health|cleanup}"
        echo "  backup  - Create backup of current deployment"
        echo "  build   - Build frontend and backend"
        echo "  deploy  - Full production deployment"
        echo "  health  - Run health checks"
        echo "  cleanup - Clean up old Docker images"
        exit 1
        ;;
esac
"""
        
        # Save deployment script
        script_path = self.project_root / "scripts" / "deploy_production.sh"
        with open(script_path, 'w', encoding='utf-8') as f:
            f.write(deployment_script)
        
        # Make script executable
        os.chmod(script_path, 0o755)
        
        logger.info(f"Production deployment script created: {script_path}")
        return script_path
    
    def create_production_checklist(self):
        """Create production deployment checklist"""
        logger.info("Creating production deployment checklist...")
        
        checklist = """# Production Deployment Checklist

## Pre-Deployment Checklist

### Environment Setup
- [ ] Production server configured and secured
- [ ] SSL certificates installed and configured
- [ ] Domain DNS records pointing to production server
- [ ] Firewall rules configured
- [ ] Backup systems in place
- [ ] Monitoring and alerting configured

### Database Setup
- [ ] Production database created
- [ ] Database backups configured
- [ ] Database migrations tested
- [ ] Database users and permissions configured
- [ ] Connection pooling configured
- [ ] Database performance tuning completed

### Security Configuration
- [ ] reCAPTCHA keys generated and configured
- [ ] API keys and secrets generated
- [ ] SSL/TLS certificates installed
- [ ] Security headers configured
- [ ] Rate limiting configured
- [ ] CORS policies configured
- [ ] Content Security Policy configured
- [ ] Authentication and authorization tested

### Application Configuration
- [ ] Environment variables configured
- [ ] Firebase project configured
- [ ] Supabase project configured
- [ ] SMS providers configured
- [ ] Email service configured
- [ ] File storage configured
- [ ] CDN configured (if applicable)

### Testing
- [ ] Unit tests passing
- [ ] Integration tests passing
- [ ] End-to-end tests passing
- [ ] Performance tests completed
- [ ] Security tests completed
- [ ] Load tests completed
- [ ] Cross-browser compatibility tested
- [ ] Mobile responsiveness tested

## Deployment Checklist

### Code Deployment
- [ ] Latest code pulled from repository
- [ ] Frontend built for production
- [ ] Backend Docker image built
- [ ] Database migrations run
- [ ] Services deployed and running
- [ ] Health checks passing

### Verification
- [ ] Application accessible via domain
- [ ] SSL certificate working
- [ ] Authentication system working
- [ ] Phone authentication tested
- [ ] reCAPTCHA functioning
- [ ] Database connections working
- [ ] External services connected
- [ ] Error monitoring working

### Performance
- [ ] Page load times acceptable
- [ ] API response times acceptable
- [ ] Database queries optimized
- [ ] Caching working
- [ ] CDN serving assets
- [ ] Compression enabled

## Post-Deployment Checklist

### Monitoring
- [ ] Application monitoring active
- [ ] Error tracking active
- [ ] Performance monitoring active
- [ ] User analytics active
- [ ] Security monitoring active
- [ ] Uptime monitoring active

### Backup and Recovery
- [ ] Automated backups running
- [ ] Backup restoration tested
- [ ] Disaster recovery plan documented
- [ ] Recovery procedures tested

### Documentation
- [ ] API documentation updated
- [ ] Deployment documentation updated
- [ ] Troubleshooting guide updated
- [ ] User documentation updated
- [ ] Support procedures documented

### Security Review
- [ ] Security audit completed
- [ ] Vulnerability scan completed
- [ ] Penetration test completed
- [ ] Security headers verified
- [ ] Access controls reviewed
- [ ] Audit logging enabled

## Ongoing Maintenance

### Daily
- [ ] Check application health
- [ ] Review error logs
- [ ] Monitor performance metrics
- [ ] Check backup status

### Weekly
- [ ] Review security logs
- [ ] Update dependencies
- [ ] Monitor storage usage
- [ ] Review user feedback

### Monthly
- [ ] Security audit
- [ ] Performance review
- [ ] Backup verification
- [ ] Documentation update

### Quarterly
- [ ] Security assessment
- [ ] Disaster recovery test
- [ ] Capacity planning review
- [ ] Architecture review

## Emergency Procedures

### Application Down
1. Check service status
2. Review error logs
3. Check system resources
4. Restart services if needed
5. Restore from backup if required
6. Notify stakeholders

### Security Incident
1. Identify and contain threat
2. Preserve evidence
3. Notify security team
4. Document incident
5. Implement fixes
6. Review and improve procedures

### Data Loss
1. Stop affected services
2. Identify cause of loss
3. Restore from backup
4. Verify data integrity
5. Implement preventive measures
6. Review backup procedures

## Contact Information

### Development Team
- Lead Developer: [Name] - [Email] - [Phone]
- Backend Developer: [Name] - [Email] - [Phone]
- Frontend Developer: [Name] - [Email] - [Phone]

### Operations Team
- DevOps Engineer: [Name] - [Email] - [Phone]
- System Administrator: [Name] - [Email] - [Phone]
- Security Officer: [Name] - [Email] - [Phone]

### External Services
- Hosting Provider: [Provider] - [Support] - [Phone]
- Database Provider: [Provider] - [Support] - [Phone]
- CDN Provider: [Provider] - [Support] - [Phone]

---

**Important**: This checklist should be reviewed and updated regularly to ensure comprehensive coverage of all deployment aspects.
"""
        
        # Save checklist
        checklist_path = self.project_root / "PRODUCTION_DEPLOYMENT_CHECKLIST.md"
        with open(checklist_path, 'w', encoding='utf-8') as f:
            f.write(checklist)
        
        logger.info(f"Production deployment checklist created: {checklist_path}")
        return checklist_path
    
    def run_setup(self):
        """Run the complete production environment setup"""
        logger.info("Starting production environment setup...")
        
        try:
            # Create all configuration files
            self.create_production_env_files()
            self.create_recaptcha_setup_guide()
            self.create_production_deployment_script()
            self.create_production_checklist()
            
            logger.info("Production environment setup completed successfully!")
            
            # Print summary
            print("\n" + "="*60)
            print("🚀 PRODUCTION ENVIRONMENT SETUP COMPLETED")
            print("="*60)
            print("✅ Production environment files created")
            print("✅ reCAPTCHA setup guide created")
            print("✅ Production deployment script created")
            print("✅ Production deployment checklist created")
            print("\n📁 Generated files:")
            print("   backend/.env.production")
            print("   frontend/.env.production")
            print("   RECAPTCHA_PRODUCTION_SETUP_GUIDE.md")
            print("   scripts/deploy_production.sh")
            print("   PRODUCTION_DEPLOYMENT_CHECKLIST.md")
            print("\n🔑 Security keys generated:")
            print("   JWT_SECRET_KEY")
            print("   SESSION_SECRET")
            print("   ENCRYPTION_KEY")
            print("   API_SECRET_KEY")
            print("   And more...")
            print("\n⚠️  IMPORTANT NEXT STEPS:")
            print("   1. Replace placeholder values with actual credentials")
            print("   2. Set up reCAPTCHA keys following the guide")
            print("   3. Configure Firebase and Supabase projects")
            print("   4. Set up SMS providers (Twilio/MessageBird)")
            print("   5. Configure domain and SSL certificates")
            print("   6. Test all integrations before deployment")
            print("="*60)
            
        except Exception as e:
            logger.error(f"Setup failed: {e}")
            raise

if __name__ == "__main__":
    setup = ProductionEnvironmentSetup()
    setup.run_setup()
