#!/bin/bash

# RPM Platform Security Audit and Compliance Verification Script
# This script performs comprehensive security checks and compliance verification

set -e  # Exit on any error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
TARGET_URL="${TARGET_URL:-http://localhost:5174}"
REPORT_DIR="security-reports"
REPORT_FILE="$REPORT_DIR/security-audit-$(date +%Y%m%d_%H%M%S).json"
COMPLIANCE_FRAMEWORKS=("HIPAA" "GDPR" "SOC2" "HITECH")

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

# Create report directory
create_report_directory() {
    mkdir -p "$REPORT_DIR"
}

# Check SSL/TLS configuration
check_ssl_configuration() {
    log "Checking SSL/TLS configuration..."
    
    local ssl_results=()
    
    if [[ "$TARGET_URL" == https://* ]]; then
        local hostname=$(echo "$TARGET_URL" | sed 's|https://||' | sed 's|/.*||')
        
        # Check SSL certificate
        if openssl s_client -connect "$hostname:443" -servername "$hostname" </dev/null 2>/dev/null | openssl x509 -noout -text | grep -q "Signature Algorithm"; then
            ssl_results+=("SSL certificate: PASS")
        else
            ssl_results+=("SSL certificate: FAIL")
        fi
        
        # Check TLS version
        local tls_version=$(openssl s_client -connect "$hostname:443" -servername "$hostname" </dev/null 2>/dev/null | grep "TLSv" | head -1)
        if echo "$tls_version" | grep -q "TLSv1.2\|TLSv1.3"; then
            ssl_results+=("TLS version: PASS ($tls_version)")
        else
            ssl_results+=("TLS version: FAIL ($tls_version)")
        fi
        
        # Check certificate expiration
        local cert_exp=$(openssl s_client -connect "$hostname:443" -servername "$hostname" </dev/null 2>/dev/null | openssl x509 -noout -dates | grep "notAfter" | cut -d= -f2)
        local exp_timestamp=$(date -d "$cert_exp" +%s)
        local current_timestamp=$(date +%s)
        local days_until_exp=$(( (exp_timestamp - current_timestamp) / 86400 ))
        
        if [ $days_until_exp -gt 30 ]; then
            ssl_results+=("Certificate expiration: PASS ($days_until_exp days)")
        else
            ssl_results+=("Certificate expiration: FAIL ($days_until_exp days)")
        fi
    else
        ssl_results+=("SSL/TLS: NOT CONFIGURED")
    fi
    
    printf '%s\n' "${ssl_results[@]}"
}

# Check security headers
check_security_headers() {
    log "Checking security headers..."
    
    local headers_results=()
    local response_headers=$(curl -s -I "$TARGET_URL" 2>/dev/null)
    
    # Check for security headers
    local security_headers=(
        "x-frame-options"
        "x-content-type-options"
        "x-xss-protection"
        "strict-transport-security"
        "content-security-policy"
        "referrer-policy"
        "permissions-policy"
    )
    
    for header in "${security_headers[@]}"; do
        if echo "$response_headers" | grep -qi "$header"; then
            headers_results+=("$header: PRESENT")
        else
            headers_results+=("$header: MISSING")
        fi
    done
    
    printf '%s\n' "${headers_results[@]}"
}

# Check OWASP Top 10 vulnerabilities
check_owasp_vulnerabilities() {
    log "Checking OWASP Top 10 vulnerabilities..."
    
    local owasp_results=()
    
    # A01: Broken Access Control
    local auth_test=$(curl -s "$TARGET_URL/api/admin/users" 2>/dev/null)
    if echo "$auth_test" | grep -q "unauthorized\|401\|403"; then
        owasp_results+=("A01 Broken Access Control: PASS")
    else
        owasp_results+=("A01 Broken Access Control: VULNERABLE")
    fi
    
    # A02: Cryptographic Failures
    local crypto_test=$(curl -s "$TARGET_URL/api/auth/login" -X POST -H "Content-Type: application/json" -d '{"email":"test","password":"test"}' 2>/dev/null)
    if echo "$crypto_test" | grep -q "token\|jwt"; then
        owasp_results+=("A02 Cryptographic Failures: PASS")
    else
        owasp_results+=("A02 Cryptographic Failures: NEEDS REVIEW")
    fi
    
    # A03: Injection
    local injection_test=$(curl -s "$TARGET_URL/api/search?q=<script>alert(1)</script>" 2>/dev/null)
    if echo "$injection_test" | grep -q "<script>"; then
        owasp_results+=("A03 Injection: VULNERABLE")
    else
        owasp_results+=("A03 Injection: PASS")
    fi
    
    # A04: Insecure Design
    owasp_results+=("A04 Insecure Design: MANUAL REVIEW REQUIRED")
    
    # A05: Security Misconfiguration
    local config_test=$(curl -s "$TARGET_URL/.env" 2>/dev/null)
    if echo "$config_test" | grep -q "DATABASE_URL\|SECRET_KEY"; then
        owasp_results+=("A05 Security Misconfiguration: VULNERABLE")
    else
        owasp_results+=("A05 Security Misconfiguration: PASS")
    fi
    
    # A06: Vulnerable Components
    owasp_results+=("A06 Vulnerable Components: MANUAL REVIEW REQUIRED")
    
    # A07: Authentication Failures
    local auth_fail_test=$(curl -s "$TARGET_URL/api/auth/login" -X POST -H "Content-Type: application/json" -d '{"email":"","password":""}' 2>/dev/null)
    if echo "$auth_fail_test" | grep -q "error\|invalid"; then
        owasp_results+=("A07 Authentication Failures: PASS")
    else
        owasp_results+=("A07 Authentication Failures: VULNERABLE")
    fi
    
    # A08: Software and Data Integrity Failures
    owasp_results+=("A08 Software and Data Integrity Failures: MANUAL REVIEW REQUIRED")
    
    # A09: Security Logging and Monitoring Failures
    local logging_test=$(curl -s "$TARGET_URL/api/admin/logs" 2>/dev/null)
    if echo "$logging_test" | grep -q "unauthorized\|401"; then
        owasp_results+=("A09 Security Logging: PASS")
    else
        owasp_results+=("A09 Security Logging: NEEDS REVIEW")
    fi
    
    # A10: Server-Side Request Forgery (SSRF)
    owasp_results+=("A10 SSRF: MANUAL REVIEW REQUIRED")
    
    printf '%s\n' "${owasp_results[@]}"
}

# Check HIPAA compliance
check_hipaa_compliance() {
    log "Checking HIPAA compliance..."
    
    local hipaa_results=()
    
    # Administrative Safeguards
    hipaa_results+=("Administrative Safeguards: MANUAL REVIEW REQUIRED")
    
    # Physical Safeguards
    hipaa_results+=("Physical Safeguards: MANUAL REVIEW REQUIRED")
    
    # Technical Safeguards
    local encryption_test=$(curl -s -I "$TARGET_URL" 2>/dev/null)
    if echo "$encryption_test" | grep -qi "strict-transport-security"; then
        hipaa_results+=("Technical Safeguards - Encryption: PASS")
    else
        hipaa_results+=("Technical Safeguards - Encryption: NEEDS IMPROVEMENT")
    fi
    
    # Access Control
    local access_test=$(curl -s "$TARGET_URL/api/patients" 2>/dev/null)
    if echo "$access_test" | grep -q "unauthorized\|401"; then
        hipaa_results+=("Technical Safeguards - Access Control: PASS")
    else
        hipaa_results+=("Technical Safeguards - Access Control: NEEDS REVIEW")
    fi
    
    # Audit Controls
    hipaa_results+=("Technical Safeguards - Audit Controls: MANUAL REVIEW REQUIRED")
    
    # Integrity
    hipaa_results+=("Technical Safeguards - Integrity: MANUAL REVIEW REQUIRED")
    
    # Transmission Security
    if [[ "$TARGET_URL" == https://* ]]; then
        hipaa_results+=("Technical Safeguards - Transmission Security: PASS")
    else
        hipaa_results+=("Technical Safeguards - Transmission Security: FAIL")
    fi
    
    printf '%s\n' "${hipaa_results[@]}"
}

# Check GDPR compliance
check_gdpr_compliance() {
    log "Checking GDPR compliance..."
    
    local gdpr_results=()
    
    # Data Protection by Design and Default
    gdpr_results+=("Data Protection by Design: MANUAL REVIEW REQUIRED")
    
    # Right to be Informed
    local privacy_test=$(curl -s "$TARGET_URL/privacy" 2>/dev/null)
    if echo "$privacy_test" | grep -q "privacy\|data"; then
        gdpr_results+=("Right to be Informed: PASS")
    else
        gdpr_results+=("Right to be Informed: NEEDS IMPROVEMENT")
    fi
    
    # Right of Access
    gdpr_results+=("Right of Access: MANUAL REVIEW REQUIRED")
    
    # Right to Rectification
    gdpr_results+=("Right to Rectification: MANUAL REVIEW REQUIRED")
    
    # Right to Erasure
    gdpr_results+=("Right to Erasure: MANUAL REVIEW REQUIRED")
    
    # Right to Restrict Processing
    gdpr_results+=("Right to Restrict Processing: MANUAL REVIEW REQUIRED")
    
    # Right to Data Portability
    gdpr_results+=("Right to Data Portability: MANUAL REVIEW REQUIRED")
    
    # Right to Object
    gdpr_results+=("Right to Object: MANUAL REVIEW REQUIRED")
    
    # Rights in Relation to Automated Decision Making
    gdpr_results+=("Automated Decision Making: MANUAL REVIEW REQUIRED")
    
    printf '%s\n' "${gdpr_results[@]}"
}

# Check dependency vulnerabilities
check_dependency_vulnerabilities() {
    log "Checking dependency vulnerabilities..."
    
    local dep_results=()
    
    # Check npm vulnerabilities
    if command -v npm &> /dev/null; then
        cd frontend
        if npm audit --audit-level=moderate 2>/dev/null; then
            dep_results+=("NPM dependencies: PASS")
        else
            dep_results+=("NPM dependencies: VULNERABILITIES FOUND")
        fi
        cd ..
    else
        dep_results+=("NPM dependencies: NPM NOT AVAILABLE")
    fi
    
    # Check Python vulnerabilities
    if command -v pip &> /dev/null; then
        cd backend
        if pip-audit 2>/dev/null; then
            dep_results+=("Python dependencies: PASS")
        else
            dep_results+=("Python dependencies: VULNERABILITIES FOUND")
        fi
        cd ..
    else
        dep_results+=("Python dependencies: PIP-AUDIT NOT AVAILABLE")
    fi
    
    printf '%s\n' "${dep_results[@]}"
}

# Check authentication and authorization
check_auth_authorization() {
    log "Checking authentication and authorization..."
    
    local auth_results=()
    
    # Test authentication endpoints
    local login_test=$(curl -s "$TARGET_URL/api/auth/login" -X POST -H "Content-Type: application/json" -d '{"email":"invalid","password":"invalid"}' 2>/dev/null)
    if echo "$login_test" | grep -q "error\|invalid\|unauthorized"; then
        auth_results+=("Authentication endpoint: PASS")
    else
        auth_results+=("Authentication endpoint: NEEDS REVIEW")
    fi
    
    # Test protected endpoints
    local protected_test=$(curl -s "$TARGET_URL/api/patients" 2>/dev/null)
    if echo "$protected_test" | grep -q "unauthorized\|401\|403"; then
        auth_results+=("Protected endpoint access: PASS")
    else
        auth_results+=("Protected endpoint access: VULNERABLE")
    fi
    
    # Test session management
    local session_test=$(curl -s "$TARGET_URL/api/auth/status" 2>/dev/null)
    if echo "$session_test" | grep -q "unauthenticated\|401"; then
        auth_results+=("Session management: PASS")
    else
        auth_results+=("Session management: NEEDS REVIEW")
    fi
    
    printf '%s\n' "${auth_results[@]}"
}

# Check data validation and sanitization
check_data_validation() {
    log "Checking data validation and sanitization..."
    
    local validation_results=()
    
    # Test XSS protection
    local xss_test=$(curl -s "$TARGET_URL/api/search" -X POST -H "Content-Type: application/json" -d '{"query":"<script>alert(1)</script>"}' 2>/dev/null)
    if echo "$xss_test" | grep -q "<script>"; then
        validation_results+=("XSS protection: VULNERABLE")
    else
        validation_results+=("XSS protection: PASS")
    fi
    
    # Test SQL injection protection
    local sql_test=$(curl -s "$TARGET_URL/api/search?q=' OR '1'='1" 2>/dev/null)
    if echo "$sql_test" | grep -q "error\|syntax"; then
        validation_results+=("SQL injection protection: NEEDS REVIEW")
    else
        validation_results+=("SQL injection protection: PASS")
    fi
    
    # Test input validation
    local input_test=$(curl -s "$TARGET_URL/api/users" -X POST -H "Content-Type: application/json" -d '{"email":"invalid-email","password":""}' 2>/dev/null)
    if echo "$input_test" | grep -q "error\|invalid\|required"; then
        validation_results+=("Input validation: PASS")
    else
        validation_results+=("Input validation: NEEDS REVIEW")
    fi
    
    printf '%s\n' "${validation_results[@]}"
}

# Check logging and monitoring
check_logging_monitoring() {
    log "Checking logging and monitoring..."
    
    local logging_results=()
    
    # Test error logging
    local error_test=$(curl -s "$TARGET_URL/api/nonexistent" 2>/dev/null)
    if echo "$error_test" | grep -q "404\|not found"; then
        logging_results+=("Error handling: PASS")
    else
        logging_results+=("Error handling: NEEDS REVIEW")
    fi
    
    # Test audit logging
    logging_results+=("Audit logging: MANUAL REVIEW REQUIRED")
    
    # Test security event logging
    logging_results+=("Security event logging: MANUAL REVIEW REQUIRED")
    
    # Test monitoring endpoints
    local monitoring_test=$(curl -s "$TARGET_URL/health" 2>/dev/null)
    if echo "$monitoring_test" | grep -q "status\|health"; then
        logging_results+=("Health monitoring: PASS")
    else
        logging_results+=("Health monitoring: NEEDS REVIEW")
    fi
    
    printf '%s\n' "${logging_results[@]}"
}

# Generate security report
generate_security_report() {
    log "Generating comprehensive security report..."
    
    local ssl_config=$(check_ssl_configuration)
    local security_headers=$(check_security_headers)
    local owasp_vulns=$(check_owasp_vulnerabilities)
    local hipaa_compliance=$(check_hipaa_compliance)
    local gdpr_compliance=$(check_gdpr_compliance)
    local dep_vulns=$(check_dependency_vulnerabilities)
    local auth_authz=$(check_auth_authorization)
    local data_validation=$(check_data_validation)
    local logging_monitoring=$(check_logging_monitoring)
    
    # Calculate overall security score
    local total_checks=0
    local passed_checks=0
    
    # Count checks (simplified - in reality would parse results more carefully)
    for result in "$ssl_config" "$security_headers" "$owasp_vulns" "$hipaa_compliance" "$gdpr_compliance" "$dep_vulns" "$auth_authz" "$data_validation" "$logging_monitoring"; do
        while IFS= read -r line; do
            total_checks=$((total_checks + 1))
            if echo "$line" | grep -q "PASS"; then
                passed_checks=$((passed_checks + 1))
            fi
        done <<< "$result"
    done
    
    local security_score=$(( passed_checks * 100 / total_checks ))
    
    # Generate JSON report
    cat > "$REPORT_FILE" << EOF
{
  "timestamp": "$(date -Iseconds)",
  "target_url": "$TARGET_URL",
  "security_score": $security_score,
  "total_checks": $total_checks,
  "passed_checks": $passed_checks,
  "findings": {
    "ssl_configuration": $(printf '%s\n' "$ssl_config" | jq -R . | jq -s .),
    "security_headers": $(printf '%s\n' "$security_headers" | jq -R . | jq -s .),
    "owasp_vulnerabilities": $(printf '%s\n' "$owasp_vulns" | jq -R . | jq -s .),
    "hipaa_compliance": $(printf '%s\n' "$hipaa_compliance" | jq -R . | jq -s .),
    "gdpr_compliance": $(printf '%s\n' "$gdpr_compliance" | jq -R . | jq -s .),
    "dependency_vulnerabilities": $(printf '%s\n' "$dep_vulns" | jq -R . | jq -s .),
    "authentication_authorization": $(printf '%s\n' "$auth_authz" | jq -R . | jq -s .),
    "data_validation": $(printf '%s\n' "$data_validation" | jq -R . | jq -s .),
    "logging_monitoring": $(printf '%s\n' "$logging_monitoring" | jq -R . | jq -s .)
  },
  "recommendations": [
    "Implement comprehensive security headers",
    "Regularly update dependencies",
    "Conduct regular security audits",
    "Implement proper logging and monitoring",
    "Ensure HIPAA and GDPR compliance",
    "Perform regular penetration testing",
    "Implement web application firewall",
    "Regular security training for developers"
  ],
  "compliance_status": {
    "hipaa": "NEEDS_REVIEW",
    "gdpr": "NEEDS_REVIEW",
    "soc2": "NEEDS_REVIEW",
    "hitech": "NEEDS_REVIEW"
  },
  "next_steps": [
    "Address critical vulnerabilities immediately",
    "Implement missing security controls",
    "Schedule regular security assessments",
    "Update security policies and procedures",
    "Conduct employee security training"
  ]
}
EOF
    
    success "Security report generated: $REPORT_FILE"
    success "Overall Security Score: $security_score%"
}

# Main function
main() {
    log "Starting RPM Platform Security Audit and Compliance Verification..."
    
    create_report_directory
    generate_security_report
    
    if [ $security_score -ge 80 ]; then
        success "Security audit completed successfully!"
        success "Security score: $security_score%"
    elif [ $security_score -ge 60 ]; then
        warning "Security audit completed with warnings"
        warning "Security score: $security_score%"
    else
        error "Security audit completed with critical issues"
        error "Security score: $security_score%"
    fi
    
    log "Please review the detailed report at: $REPORT_FILE"
}

# Show usage
usage() {
    echo "Usage: $0 [options]"
    echo ""
    echo "Options:"
    echo "  --target-url <url>    Set target URL for security testing"
    echo "  --report-dir <dir>    Set report directory (default: security-reports)"
    echo "  --help                Show this help message"
    echo ""
    echo "Examples:"
    echo "  $0                    # Run security audit with default settings"
    echo "  $0 --target-url https://my-rpm.com  # Audit production URL"
}

# Parse command line arguments
while [[ $# -gt 0 ]]; do
    case $1 in
        --target-url)
            TARGET_URL="$2"
            shift 2
            ;;
        --report-dir)
            REPORT_DIR="$2"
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
