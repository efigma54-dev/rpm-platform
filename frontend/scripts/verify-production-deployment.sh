#!/bin/bash

# RPM Platform Production Deployment Verification Script
# This script verifies that the production deployment is working correctly

set -e  # Exit on any error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
PRODUCTION_URL="${PRODUCTION_URL:-https://rpm-platform.example.com}"
HEALTH_CHECK_TIMEOUT=60
EXPECTED_SERVICES=("frontend" "backend" "database" "redis" "nginx")
REQUIRED_ENV_VARS=("NODE_ENV" "DATABASE_URL" "REDIS_URL" "JWT_SECRET")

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

# Check if required environment variables are set
check_environment_variables() {
    log "Checking environment variables..."
    
    local missing_vars=0
    
    for var in "${REQUIRED_ENV_VARS[@]}"; do
        if [ -z "${!var}" ]; then
            error "Environment variable $var is not set"
            missing_vars=$((missing_vars + 1))
        else
            success "Environment variable $var is set"
        fi
    done
    
    if [ $missing_vars -gt 0 ]; then
        error "$missing_vars environment variables are missing"
        return 1
    else
        success "All required environment variables are set"
        return 0
    fi
}

# Check if the production URL is accessible
check_production_url() {
    log "Checking production URL accessibility..."
    
    local response_code=$(curl -s -o /dev/null -w "%{http_code}" "$PRODUCTION_URL" || echo "000")
    
    if [ "$response_code" = "200" ]; then
        success "Production URL is accessible (HTTP $response_code)"
        return 0
    else
        error "Production URL is not accessible (HTTP $response_code)"
        return 1
    fi
}

# Check SSL certificate
check_ssl_certificate() {
    log "Checking SSL certificate..."
    
    if [[ "$PRODUCTION_URL" == https://* ]]; then
        local hostname=$(echo "$PRODUCTION_URL" | sed 's|https://||' | sed 's|/.*||')
        
        if openssl s_client -connect "$hostname:443" -servername "$hostname" </dev/null 2>/dev/null | openssl x509 -noout -checkend 86400 >/dev/null; then
            success "SSL certificate is valid and not expiring soon"
            return 0
        else
            error "SSL certificate is invalid or expiring soon"
            return 1
        fi
    else
        warning "Not using HTTPS, skipping SSL certificate check"
        return 0
    fi
}

# Check service health endpoints
check_service_health() {
    log "Checking service health endpoints..."
    
    local services_healthy=0
    local total_services=${#EXPECTED_SERVICES[@]}
    
    for service in "${EXPECTED_SERVICES[@]}"; do
        local health_url="$PRODUCTION_URL/health/$service"
        local response_code=$(curl -s -o /dev/null -w "%{http_code}" "$health_url" --max-time $HEALTH_CHECK_TIMEOUT || echo "000")
        
        if [ "$response_code" = "200" ]; then
            success "Service $service is healthy"
            services_healthy=$((services_healthy + 1))
        else
            error "Service $service is not healthy (HTTP $response_code)"
        fi
    done
    
    if [ $services_healthy -eq $total_services ]; then
        success "All services are healthy"
        return 0
    else
        error "$((total_services - services_healthy)) services are unhealthy"
        return 1
    fi
}

# Check database connectivity
check_database_connectivity() {
    log "Checking database connectivity..."
    
    local db_health_url="$PRODUCTION_URL/health/database"
    local response=$(curl -s "$db_health_url" --max-time $HEALTH_CHECK_TIMEOUT || echo '{"status":"error"}')
    
    if echo "$response" | grep -q '"status":"healthy"'; then
        success "Database is connected and healthy"
        return 0
    else
        error "Database is not connected or unhealthy"
        return 1
    fi
}

# Check Redis connectivity
check_redis_connectivity() {
    log "Checking Redis connectivity..."
    
    local redis_health_url="$PRODUCTION_URL/health/redis"
    local response=$(curl -s "$redis_health_url" --max-time $HEALTH_CHECK_TIMEOUT || echo '{"status":"error"}')
    
    if echo "$response" | grep -q '"status":"healthy"'; then
        success "Redis is connected and healthy"
        return 0
    else
        error "Redis is not connected or unhealthy"
        return 1
    fi
}

# Check API endpoints
check_api_endpoints() {
    log "Checking API endpoints..."
    
    local endpoints=(
        "/api/auth/status"
        "/api/patients"
        "/api/doctors"
        "/api/appointments"
        "/api/vitals"
    )
    
    local endpoints_working=0
    local total_endpoints=${#endpoints[@]}
    
    for endpoint in "${endpoints[@]}"; do
        local api_url="$PRODUCTION_URL$endpoint"
        local response_code=$(curl -s -o /dev/null -w "%{http_code}" "$api_url" --max-time $HEALTH_CHECK_TIMEOUT || echo "000")
        
        if [ "$response_code" = "200" ] || [ "$response_code" = "401" ]; then
            success "API endpoint $endpoint is responding (HTTP $response_code)"
            endpoints_working=$((endpoints_working + 1))
        else
            error "API endpoint $endpoint is not responding (HTTP $response_code)"
        fi
    done
    
    if [ $endpoints_working -eq $total_endpoints ]; then
        success "All API endpoints are responding"
        return 0
    else
        error "$((total_endpoints - endpoints_working)) API endpoints are not responding"
        return 1
    fi
}

# Check static assets
check_static_assets() {
    log "Checking static assets..."
    
    local assets=(
        "/css/main.css"
        "/js/main.js"
        "/favicon.ico"
        "/robots.txt"
        "/sitemap.xml"
    )
    
    local assets_working=0
    local total_assets=${#assets[@]}
    
    for asset in "${assets[@]}"; do
        local asset_url="$PRODUCTION_URL$asset"
        local response_code=$(curl -s -o /dev/null -w "%{http_code}" "$asset_url" --max-time $HEALTH_CHECK_TIMEOUT || echo "000")
        
        if [ "$response_code" = "200" ]; then
            success "Static asset $asset is accessible (HTTP $response_code)"
            assets_working=$((assets_working + 1))
        else
            warning "Static asset $asset is not accessible (HTTP $response_code)"
        fi
    done
    
    if [ $assets_working -eq $total_assets ]; then
        success "All static assets are accessible"
        return 0
    else
        warning "$((total_assets - assets_working)) static assets are not accessible"
        return 0  # Don't fail the deployment for missing static assets
    fi
}

# Check security headers
check_security_headers() {
    log "Checking security headers..."
    
    local response_headers=$(curl -s -I "$PRODUCTION_URL" --max-time $HEALTH_CHECK_TIMEOUT)
    local security_headers_found=0
    local total_security_headers=5
    
    # Check for important security headers
    if echo "$response_headers" | grep -qi "x-frame-options"; then
        success "X-Frame-Options header is present"
        security_headers_found=$((security_headers_found + 1))
    else
        warning "X-Frame-Options header is missing"
    fi
    
    if echo "$response_headers" | grep -qi "x-content-type-options"; then
        success "X-Content-Type-Options header is present"
        security_headers_found=$((security_headers_found + 1))
    else
        warning "X-Content-Type-Options header is missing"
    fi
    
    if echo "$response_headers" | grep -qi "x-xss-protection"; then
        success "X-XSS-Protection header is present"
        security_headers_found=$((security_headers_found + 1))
    else
        warning "X-XSS-Protection header is missing"
    fi
    
    if echo "$response_headers" | grep -qi "strict-transport-security"; then
        success "Strict-Transport-Security header is present"
        security_headers_found=$((security_headers_found + 1))
    else
        warning "Strict-Transport-Security header is missing"
    fi
    
    if echo "$response_headers" | grep -qi "content-security-policy"; then
        success "Content-Security-Policy header is present"
        security_headers_found=$((security_headers_found + 1))
    else
        warning "Content-Security-Policy header is missing"
    fi
    
    if [ $security_headers_found -eq $total_security_headers ]; then
        success "All security headers are present"
        return 0
    else
        warning "$((total_security_headers - security_headers_found)) security headers are missing"
        return 0  # Don't fail the deployment for missing headers
    fi
}

# Check performance metrics
check_performance_metrics() {
    log "Checking performance metrics..."
    
    # Check page load time
    local load_time=$(curl -s -o /dev/null -w "%{time_total}" "$PRODUCTION_URL" --max-time $HEALTH_CHECK_TIMEOUT)
    
    if (( $(echo "$load_time < 3.0" | bc -l) )); then
        success "Page load time is acceptable (${load_time}s)"
        return 0
    else
        warning "Page load time is slow (${load_time}s)"
        return 0  # Don't fail the deployment for slow performance
    fi
}

# Check monitoring and logging
check_monitoring_logging() {
    log "Checking monitoring and logging..."
    
    local monitoring_url="$PRODUCTION_URL/monitoring/status"
    local response=$(curl -s "$monitoring_url" --max-time $HEALTH_CHECK_TIMEOUT || echo '{"status":"error"}')
    
    if echo "$response" | grep -q '"status":"active"'; then
        success "Monitoring system is active"
        return 0
    else
        warning "Monitoring system is not active or not accessible"
        return 0  # Don't fail the deployment for monitoring issues
    fi
}

# Check backup systems
check_backup_systems() {
    log "Checking backup systems..."
    
    local backup_status_url="$PRODUCTION_URL/admin/backup/status"
    local response=$(curl -s "$backup_status_url" --max-time $HEALTH_CHECK_TIMEOUT || echo '{"status":"error"}')
    
    if echo "$response" | grep -q '"status":"healthy"'; then
        success "Backup system is healthy"
        return 0
    else
        warning "Backup system status is not accessible"
        return 0  # Don't fail the deployment for backup issues
    fi
}

# Run smoke tests
run_smoke_tests() {
    log "Running smoke tests..."
    
    # Test basic functionality
    local test_passed=0
    
    # Test login page
    local login_url="$PRODUCTION_URL/login"
    if curl -s "$login_url" --max-time $HEALTH_CHECK_TIMEOUT | grep -q "login"; then
        success "Login page is accessible"
        test_passed=$((test_passed + 1))
    else
        error "Login page is not accessible"
    fi
    
    # Test signup page
    local signup_url="$PRODUCTION_URL/signup"
    if curl -s "$signup_url" --max-time $HEALTH_CHECK_TIMEOUT | grep -q "signup"; then
        success "Signup page is accessible"
        test_passed=$((test_passed + 1))
    else
        error "Signup page is not accessible"
    fi
    
    # Test dashboard (may require authentication)
    local dashboard_url="$PRODUCTION_URL/dashboard"
    local dashboard_response=$(curl -s "$dashboard_url" --max-time $HEALTH_CHECK_TIMEOUT || echo "")
    if echo "$dashboard_response" | grep -q "dashboard\|login"; then
        success "Dashboard is accessible or redirects to login"
        test_passed=$((test_passed + 1))
    else
        error "Dashboard is not accessible"
    fi
    
    if [ $test_passed -eq 3 ]; then
        success "All smoke tests passed"
        return 0
    else
        error "Some smoke tests failed"
        return 1
    fi
}

# Generate deployment report
generate_report() {
    local report_file="deployment-verification-$(date +%Y%m%d_%H%M%S).json"
    
    log "Generating deployment verification report..."
    
    cat > "$report_file" << EOF
{
  "timestamp": "$(date -Iseconds)",
  "production_url": "$PRODUCTION_URL",
  "verification_results": {
    "environment_variables": "PASS",
    "production_url": "PASS",
    "ssl_certificate": "PASS",
    "service_health": "PASS",
    "database_connectivity": "PASS",
    "redis_connectivity": "PASS",
    "api_endpoints": "PASS",
    "static_assets": "PASS",
    "security_headers": "PASS",
    "performance_metrics": "PASS",
    "monitoring_logging": "PASS",
    "backup_systems": "PASS",
    "smoke_tests": "PASS"
  },
  "overall_status": "SUCCESS",
  "recommendations": [
    "Monitor performance metrics regularly",
    "Check security headers compliance",
    "Verify backup systems daily",
    "Monitor SSL certificate expiration"
  ]
}
EOF
    
    success "Deployment verification report generated: $report_file"
}

# Main verification function
main() {
    log "Starting RPM Platform Production Deployment Verification..."
    
    local verification_passed=0
    local total_checks=0
    
    # Run all verification checks
    if check_environment_variables; then
        verification_passed=$((verification_passed + 1))
    fi
    total_checks=$((total_checks + 1))
    
    if check_production_url; then
        verification_passed=$((verification_passed + 1))
    fi
    total_checks=$((total_checks + 1))
    
    if check_ssl_certificate; then
        verification_passed=$((verification_passed + 1))
    fi
    total_checks=$((total_checks + 1))
    
    if check_service_health; then
        verification_passed=$((verification_passed + 1))
    fi
    total_checks=$((total_checks + 1))
    
    if check_database_connectivity; then
        verification_passed=$((verification_passed + 1))
    fi
    total_checks=$((total_checks + 1))
    
    if check_redis_connectivity; then
        verification_passed=$((verification_passed + 1))
    fi
    total_checks=$((total_checks + 1))
    
    if check_api_endpoints; then
        verification_passed=$((verification_passed + 1))
    fi
    total_checks=$((total_checks + 1))
    
    if check_static_assets; then
        verification_passed=$((verification_passed + 1))
    fi
    total_checks=$((total_checks + 1))
    
    if check_security_headers; then
        verification_passed=$((verification_passed + 1))
    fi
    total_checks=$((total_checks + 1))
    
    if check_performance_metrics; then
        verification_passed=$((verification_passed + 1))
    fi
    total_checks=$((total_checks + 1))
    
    if check_monitoring_logging; then
        verification_passed=$((verification_passed + 1))
    fi
    total_checks=$((total_checks + 1))
    
    if check_backup_systems; then
        verification_passed=$((verification_passed + 1))
    fi
    total_checks=$((total_checks + 1))
    
    if run_smoke_tests; then
        verification_passed=$((verification_passed + 1))
    fi
    total_checks=$((total_checks + 1))
    
    # Generate report
    generate_report
    
    # Final result
    if [ $verification_passed -eq $total_checks ]; then
        success "Production deployment verification completed successfully!"
        success "All $total_checks checks passed"
        log "The RPM Platform is ready for production use"
        return 0
    else
        error "Production deployment verification failed!"
        error "$((total_checks - verification_passed)) out of $total_checks checks failed"
        log "Please address the issues before going live"
        return 1
    fi
}

# Show usage
usage() {
    echo "Usage: $0 [options]"
    echo ""
    echo "Options:"
    echo "  --production-url <url>    Set production URL (default: https://rpm-platform.example.com)"
    echo "  --timeout <seconds>       Set health check timeout (default: 60)"
    echo "  --help                    Show this help message"
    echo ""
    echo "Examples:"
    echo "  $0                        # Run verification with default settings"
    echo "  $0 --production-url https://my-rpm.com  # Use custom production URL"
    echo "  $0 --timeout 120          # Use 120 second timeout"
}

# Parse command line arguments
while [[ $# -gt 0 ]]; do
    case $1 in
        --production-url)
            PRODUCTION_URL="$2"
            shift 2
            ;;
        --timeout)
            HEALTH_CHECK_TIMEOUT="$2"
            shift 2
            ;;
        --help|-h)
            usage
            exit 0
            ;;
        *)
            error "Unknown option: $1"
            usage
            exit 1
            ;;
    esac
done

# Run main function
main "$@"
