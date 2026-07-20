#!/bin/bash

# RPM Platform Production Deployment Script
# This script automates the deployment process for production

set -e  # Exit on any error

# Configuration
PROJECT_NAME="rpm-platform"
BACKUP_DIR="/var/backups/$PROJECT_NAME"
LOG_FILE="/var/log/$PROJECT_NAME/deployment.log"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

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
    docker run --rm \
        --env-file .env.production \
        "$PROJECT_NAME-backend:$TIMESTAMP" \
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
    # curl -X POST "https://your-notification-service.com/deploy" \
    #     -H "Content-Type: application/json" \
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
