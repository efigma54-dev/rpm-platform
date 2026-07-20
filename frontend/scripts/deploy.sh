#!/bin/bash

# RPM Platform Deployment Script
# This script automates the deployment process for the RPM Platform

set -e  # Exit on any error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
ENVIRONMENT=${1:-staging}
BACKUP_BEFORE_DEPLOY=${2:-true}
HEALTH_CHECK_TIMEOUT=${3:-300}

# Logging function
log() {
    echo -e "${BLUE}[$(date +'%Y-%m-%d %H:%M:%S')] $1${NC}"
}

error() {
    echo -e "${RED}[ERROR] $1${NC}"
}

success() {
    echo -e "${GREEN}[SUCCESS] $1${NC}"
}

warning() {
    echo -e "${YELLOW}[WARNING] $1${NC}"
}

# Check prerequisites
check_prerequisites() {
    log "Checking prerequisites..."
    
    # Check if Docker is running
    if ! docker info > /dev/null 2>&1; then
        error "Docker is not running. Please start Docker first."
        exit 1
    fi
    
    # Check if docker-compose is available
    if ! command -v docker-compose &> /dev/null; then
        error "docker-compose is not installed."
        exit 1
    fi
    
    # Check if required environment files exist
    if [ ! -f ".env.${ENVIRONMENT}" ]; then
        error "Environment file .env.${ENVIRONMENT} not found."
        exit 1
    fi
    
    success "Prerequisites check passed"
}

# Backup current deployment
backup_deployment() {
    if [ "$BACKUP_BEFORE_DEPLOY" = "true" ]; then
        log "Creating backup of current deployment..."
        
        BACKUP_DIR="backups/$(date +%Y%m%d_%H%M%S)"
        mkdir -p "$BACKUP_DIR"
        
        # Backup docker-compose state
        if [ -f "docker-compose.yml" ]; then
            cp docker-compose.yml "$BACKUP_DIR/"
        fi
        
        # Backup environment files
        if [ -f ".env.${ENVIRONMENT}" ]; then
            cp ".env.${ENVIRONMENT}" "$BACKUP_DIR/"
        fi
        
        # Backup database if postgres is running
        if docker-compose ps postgres | grep -q "Up"; then
            log "Creating database backup..."
            docker-compose exec -T postgres pg_dump -U postgres rpm_platform | gzip > "$BACKUP_DIR/database_backup.sql.gz"
        fi
        
        success "Backup created in $BACKUP_DIR"
    fi
}

# Run tests before deployment
run_tests() {
    log "Running tests..."
    
    # Frontend tests
    log "Running frontend tests..."
    npm run test:unit
    
    # Type checking
    log "Running type checking..."
    npm run type-check
    
    # Build test
    log "Running build test..."
    npm run build:prod
    
    success "All tests passed"
}

# Build application
build_application() {
    log "Building application for ${ENVIRONMENT}..."
    
    # Build frontend
    log "Building frontend..."
    npm run build:prod
    
    # Build backend if exists
    if [ -d "../backend" ]; then
        log "Building backend..."
        cd ../backend
        pip install -r requirements.txt
        cd ../frontend
    fi
    
    success "Application built successfully"
}

# Deploy application
deploy_application() {
    log "Deploying application to ${ENVIRONMENT}..."
    
    # Set environment
    export NODE_ENV=$ENVIRONMENT
    
    # Stop existing services
    log "Stopping existing services..."
    docker-compose -f docker-compose.${ENVIRONMENT}.yml down
    
    # Pull latest images
    log "Pulling latest images..."
    docker-compose -f docker-compose.${ENVIRONMENT}.yml pull
    
    # Start services
    log "Starting services..."
    docker-compose -f docker-compose.${ENVIRONMENT}.yml up -d
    
    success "Application deployed successfully"
}

# Health check
health_check() {
    log "Performing health check..."
    
    local timeout=$HEALTH_CHECK_TIMEOUT
    local elapsed=0
    
    while [ $elapsed -lt $timeout ]; do
        if curl -f http://localhost/health > /dev/null 2>&1; then
            success "Health check passed"
            return 0
        fi
        
        sleep 5
        elapsed=$((elapsed + 5))
        log "Health check in progress... (${elapsed}s elapsed)"
    done
    
    error "Health check failed after ${timeout}s"
    return 1
}

# Post-deployment verification
post_deployment_verification() {
    log "Running post-deployment verification..."
    
    # Check if all services are running
    log "Checking service status..."
    docker-compose -f docker-compose.${ENVIRONMENT}.yml ps
    
    # Check logs for any errors
    log "Checking for errors in logs..."
    if docker-compose -f docker-compose.${ENVIRONMENT}.yml logs --tail=50 | grep -i error; then
        warning "Errors found in logs. Please check manually."
    else
        success "No errors found in logs"
    fi
    
    # Check database connectivity
    if docker-compose -f docker-compose.${ENVIRONMENT}.yml exec -T postgres pg_isready -U postgres > /dev/null 2>&1; then
        success "Database is ready"
    else
        error "Database is not ready"
        return 1
    fi
    
    success "Post-deployment verification completed"
}

# Cleanup old images and containers
cleanup() {
    log "Cleaning up old images and containers..."
    
    # Remove unused images
    docker image prune -f
    
    # Remove unused containers
    docker container prune -f
    
    success "Cleanup completed"
}

# Rollback function
rollback() {
    log "Rolling back deployment..."
    
    # Get latest backup
    LATEST_BACKUP=$(ls -t backups/ | head -n 1)
    
    if [ -z "$LATEST_BACKUP" ]; then
        error "No backup found for rollback"
        exit 1
    fi
    
    log "Rolling back to backup: $LATEST_BACKUP"
    
    # Restore environment files
    if [ -f "backups/$LATEST_BACKUP/.env.${ENVIRONMENT}" ]; then
        cp "backups/$LATEST_BACKUP/.env.${ENVIRONMENT}" ".env.${ENVIRONMENT}"
    fi
    
    # Restore database
    if [ -f "backups/$LATEST_BACKUP/database_backup.sql.gz" ]; then
        log "Restoring database..."
        gunzip -c "backups/$LATEST_BACKUP/database_backup.sql.gz" | docker-compose exec -T postgres psql -U postgres rpm_platform
    fi
    
    # Restart services
    docker-compose -f docker-compose.${ENVIRONMENT}.yml restart
    
    success "Rollback completed"
}

# Main deployment function
main() {
    log "Starting RPM Platform deployment to ${ENVIRONMENT}..."
    
    # Check if rollback is requested
    if [ "$1" = "rollback" ]; then
        rollback
        exit 0
    fi
    
    # Run deployment steps
    check_prerequisites
    backup_deployment
    run_tests
    build_application
    deploy_application
    health_check
    post_deployment_verification
    cleanup
    
    success "Deployment completed successfully!"
    log "Application is now running at http://localhost"
}

# Show usage
usage() {
    echo "Usage: $0 [environment] [backup_before_deploy] [health_check_timeout]"
    echo "  environment: staging, production (default: staging)"
    echo "  backup_before_deploy: true, false (default: true)"
    echo "  health_check_timeout: timeout in seconds (default: 300)"
    echo ""
    echo "Examples:"
    echo "  $0                    # Deploy to staging with default settings"
    echo "  $0 production        # Deploy to production"
    echo "  $0 staging false      # Deploy to staging without backup"
    echo "  $0 production true 600  # Deploy to production with 10min timeout"
    echo ""
    echo "Rollback:"
    echo "  $0 rollback          # Rollback to latest backup"
}

# Handle command line arguments
if [ "$1" = "help" ] || [ "$1" = "-h" ] || [ "$1" = "--help" ]; then
    usage
    exit 0
fi

# Run main function
main "$@"
